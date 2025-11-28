const db = require('../db');
// controllers/managerController.js
exports.getAllEmployees = async (req, res) => {
  const [rows] = await db.query('SELECT * FROM employees');
  res.json(rows);
};

exports.getEmployeeAttendance = async (req, res) => {
  const { employee_id } = req.params;
  const [rows] = await db.query('SELECT * FROM attendance WHERE employee_id=?', [employee_id]);
  res.json(rows);
};

exports.getEmployeeLeaves = async (req, res) => {
  const { employee_id } = req.params;
  const [rows] = await db.query('SELECT * FROM leaves WHERE employee_id=?', [employee_id]);
  res.json(rows);
};

exports.calculateSalary = async (req, res) => {
  const { employee_id, month, year } = req.body;
  const [empRows] = await db.query('SELECT * FROM employees WHERE id=?', [employee_id]);
  if (empRows.length === 0) return res.status(404).json({ message: "Employee not found" });
  const emp = empRows[0];

  const [attendanceRows] = await db.query(
    'SELECT COUNT(*) as present_days FROM attendance WHERE employee_id=? AND MONTH(date)=? AND YEAR(date)=? AND status="present"',
    [employee_id, month, year]
  );
  const present_days = attendanceRows[0].present_days;
  const total_days = 22;

  const gross_salary = emp.basic_salary + emp.hra + emp.da + emp.other_allowances;
  const salary_earned = Math.round((gross_salary * present_days) / total_days);
  const pf = emp.pf;
  const tax = emp.tax;
  const deductions = pf + tax;
  const net_salary = salary_earned - deductions;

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
};

// View all salary slips for all employees (GET /manager/salary-slips)
exports.getAllSalarySlips = async (req, res) => {
  const [rows] = await db.query(
    `SELECT s.*, e.name FROM salary_slips s
     JOIN employees e ON s.employee_id = e.id
     ORDER BY s.year DESC, s.month DESC`
  );
  res.json(rows);
};