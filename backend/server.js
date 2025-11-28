require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// --- AUTH MIDDLEWARE ---
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

function authorize(roles) {
  return (req, res, next) => {
    if (req.user.role === 'admin') return next(); // admin can do anything
    if (!roles.includes(req.user.role)) return res.sendStatus(403);
    next();
  };
}

// --- LOGIN ---
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const [rows] = await db.query('SELECT * FROM users WHERE username=?', [username]);
  if (rows.length === 0) return res.status(401).json({ message: 'Invalid credentials' });
  const user = rows[0];
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ message: 'Invalid credentials' });
  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role, employee_id: user.employee_id },
    process.env.JWT_SECRET,
    { expiresIn: '1d' }
  );
  res.json({ token, role: user.role });
});

// --- ADMIN: ADD MANAGER ---
app.post('/add-manager', authenticateToken, authorize(['admin']), async (req, res) => {
  const { username, password } = req.body;
  const [exists] = await db.query('SELECT * FROM users WHERE username=?', [username]);
  if (exists.length > 0) return res.status(400).json({ message: 'Username already exists' });
  const hash = await bcrypt.hash(password, 10);
  await db.query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, hash, 'manager']);
  res.json({ message: 'Manager added' });
});

// --- MANAGER: ADD EMPLOYEE ---
app.post('/add-employee', authenticateToken, authorize(['manager']), async (req, res) => {
  const { name, basic_salary, hra, da, other_allowances, pf, tax, username, password } = req.body;
  // Insert employee
  const [result] = await db.query(
    'INSERT INTO employees (name, basic_salary, hra, da, other_allowances, pf, tax) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [name, basic_salary, hra, da, other_allowances, pf, tax]
  );
  // Insert user
  const hash = await bcrypt.hash(password, 10);
  await db.query(
    'INSERT INTO users (username, password, role, employee_id) VALUES (?, ?, ?, ?)',
    [username, hash, 'employee', result.insertId]
  );
  res.json({ message: 'Employee added' });
});

// --- MANAGER/ADMIN: VIEW EMPLOYEES ---
app.get('/employees', authenticateToken, authorize(['manager', 'admin']), async (req, res) => {
  const [rows] = await db.query('SELECT * FROM employees');
  res.json(rows);
});

// --- MANAGER/ADMIN: MARK ATTENDANCE ---
app.post('/attendance', authenticateToken, authorize(['manager', 'admin']), async (req, res) => {
  const { employee_id, date, status } = req.body;
  await db.query(
    'INSERT INTO attendance (employee_id, date, status) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE status=?',
    [employee_id, date, status, status]
  );
  res.json({ message: 'Attendance marked' });
});

// --- EMPLOYEE/MANAGER/ADMIN: VIEW ATTENDANCE ---
app.get('/attendance', authenticateToken, authorize(['employee', 'manager', 'admin']), async (req, res) => {
  let employee_id = req.user.employee_id;
  let query = 'SELECT * FROM attendance';
  let params = [];
  if (req.user.role === 'employee') {
    query += ' WHERE employee_id=?';
    params.push(employee_id);
  }
  const [rows] = await db.query(query, params);
  res.json(rows);
});

// --- EMPLOYEE: APPLY FOR LEAVE ---
app.post('/apply-leave', authenticateToken, authorize(['employee']), async (req, res) => {
  const { start_date, end_date, reason } = req.body;
  const employee_id = req.user.employee_id;
  await db.query(
    'INSERT INTO leaves (employee_id, start_date, end_date, reason, status) VALUES (?, ?, ?, ?, ?)',
    [employee_id, start_date, end_date, reason, 'pending']
  );
  res.json({ message: 'Leave applied' });
});

// --- EMPLOYEE: VIEW LEAVES ---
app.get('/leaves', authenticateToken, authorize(['employee']), async (req, res) => {
  const employee_id = req.user.employee_id;
  const [rows] = await db.query('SELECT * FROM leaves WHERE employee_id=?', [employee_id]);
  res.json(rows);
});

// --- MANAGER/ADMIN: VIEW ALL LEAVES ---
app.get('/manager/leaves', authenticateToken, authorize(['manager', 'admin']), async (req, res) => {
  const [rows] = await db.query(
    'SELECT l.*, e.name FROM leaves l JOIN employees e ON l.employee_id = e.id ORDER BY l.status DESC'
  );
  res.json(rows);
});

// --- MANAGER/ADMIN: APPROVE/REJECT LEAVE ---
app.put('/leave/:id', authenticateToken, authorize(['manager', 'admin']), async (req, res) => {
  const { status } = req.body;
  const { id } = req.params;
  await db.query('UPDATE leaves SET status=? WHERE id=?', [status, id]);
  res.json({ message: `Leave ${status}` });
});

// --- MANAGER/ADMIN: CALCULATE SALARY ---
app.post('/calculate-salary', authenticateToken, authorize(['manager', 'admin']), async (req, res) => {
  const { employee_id, month, year } = req.body;
  // Fetch employee salary details
  const [empRows] = await db.query('SELECT * FROM employees WHERE id=?', [employee_id]);
  if (empRows.length === 0) return res.status(404).json({ message: "Employee not found" });
  const emp = empRows[0];

  // Count present days in the month
  const [attendanceRows] = await db.query(
    'SELECT COUNT(*) as present_days FROM attendance WHERE employee_id=? AND MONTH(date)=? AND YEAR(date)=? AND status="present"',
    [employee_id, month, year]
  );
  const present_days = attendanceRows[0].present_days;
  const total_days = 22; // Or calculate based on your business logic

  // Salary calculation
  const gross_salary = emp.basic_salary + emp.hra + emp.da + emp.other_allowances;
  const salary_earned = Math.round((gross_salary * present_days) / total_days);
  const pf = emp.pf;
  const tax = emp.tax;
  const deductions = pf + tax;
  const net_salary = salary_earned - deductions;

  // Save salary slip
  await db.query(
    `INSERT INTO salary_slips (employee_id, month, year, basic_salary, hra, da, other_allowances, pf, tax, gross_salary, deductions, net_salary)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [employee_id, month, year, emp.basic_salary, emp.hra, emp.da, emp.other_allowances, pf, tax, gross_salary, deductions, net_salary]
  );

  res.json({
    employee_id, month, year,
    gross_salary, present_days, total_days,
    salary_earned, pf, tax, deductions, net_salary
  });
});

// --- EMPLOYEE/MANAGER/ADMIN: VIEW SALARY SLIPS ---
app.get('/employee/salary-slips', authenticateToken, authorize(['employee', 'manager', 'admin']), async (req, res) => {
  let employee_id = req.user.employee_id;
  let query = 'SELECT * FROM salary_slips';
  let params = [];
  if (req.user.role === 'employee') {
    query += ' WHERE employee_id=?';
    params.push(employee_id);
  }
  const [rows] = await db.query(query, params);
  res.json(rows);
});

// --- EMPLOYEE/MANAGER/ADMIN: VIEW SPECIFIC SALARY SLIP ---
app.get('/salary-slip/:employee_id/:month/:year', authenticateToken, authorize(['employee', 'manager', 'admin']), async (req, res) => {
  const { employee_id, month, year } = req.params;
  const [rows] = await db.query(
    'SELECT * FROM salary_slips WHERE employee_id=? AND month=? AND year=?',
    [employee_id, month, year]
  );
  if (rows.length === 0) return res.status(404).json({ message: "Salary slip not found" });
  res.json(rows[0]);
});

// --- EMPLOYEE/MANAGER/ADMIN: VIEW PROFILE ---
app.get('/profile', authenticateToken, authorize(['employee', 'manager', 'admin']), async (req, res) => {
  if (req.user.role === 'employee') {
    const [rows] = await db.query('SELECT * FROM employees WHERE id=?', [req.user.employee_id]);
    res.json(rows[0]);
  } else {
    const [rows] = await db.query('SELECT * FROM users WHERE id=?', [req.user.id]);
    res.json(rows[0]);
  }
});

// --- EMPLOYEE/MANAGER/ADMIN: CHANGE PASSWORD ---
app.put('/change-password', authenticateToken, authorize(['employee', 'manager', 'admin']), async (req, res) => {
  const { current, password } = req.body;
  const [rows] = await db.query('SELECT * FROM users WHERE id=?', [req.user.id]);
  const user = rows[0];
  const valid = await bcrypt.compare(current, user.password);
  if (!valid) return res.status(400).json({ message: 'Current password incorrect' });
  const hash = await bcrypt.hash(password, 10);
  await db.query('UPDATE users SET password=? WHERE id=?', [hash, req.user.id]);
  res.json({ message: 'Password updated' });
});

// --- EMPLOYEE/MANAGER/ADMIN: CHANGE USERNAME ---
app.put('/change-username', authenticateToken, authorize(['employee', 'manager', 'admin']), async (req, res) => {
  const { username } = req.body;
  const [exists] = await db.query('SELECT * FROM users WHERE username=?', [username]);
  if (exists.length > 0) return res.status(400).json({ message: 'Username already exists' });
  await db.query('UPDATE users SET username=? WHERE id=?', [username, req.user.id]);
  res.json({ message: 'Username updated' });
});

// --- HEALTH CHECK ---
app.get('/health', async (req, res) => {
  try {
    const connection = await db.getConnection();
    await connection.ping();
    connection.release();
    res.send('MySQL connection is healthy!');
  } catch (err) {
    res.status(500).send('MySQL connection failed: ' + err.message);
  }
});

// --- START SERVER ---
app.listen(process.env.PORT, () => console.log('Server running on port', process.env.PORT));
