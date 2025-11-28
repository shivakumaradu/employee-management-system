const db = require('../db');
// controllers/employeeController.js
exports.updateProfile = async (req, res) => {
  const { name } = req.body;
  await db.query('UPDATE employees SET name=? WHERE id=?', [name, req.user.employee_id]);
  res.json({ message: 'Profile updated' });
};

// View all salary slips for the logged-in employee (GET /employee/salary-slips)
exports.getMySalarySlips = async (req, res) => {
  const employee_id = req.user.employee_id;
  const [rows] = await db.query(
    `SELECT * FROM salary_slips WHERE employee_id=? ORDER BY year DESC, month DESC`,
    [employee_id]
  );
  res.json(rows);
};

// View a specific salary slip (GET /employee/salary-slip/:month/:year)
exports.getMySalarySlip = async (req, res) => {
  const employee_id = req.user.employee_id;
  const { month, year } = req.params;
  const [rows] = await db.query(
    `SELECT * FROM salary_slips WHERE employee_id=? AND month=? AND year=?`,
    [employee_id, month, year]
  );
  if (rows.length === 0) return res.status(404).json({ message: "Salary slip not found" });
  res.json(rows[0]);
};