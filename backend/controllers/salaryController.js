const db = require('../db');
// controllers/salaryController.js
exports.calculateSalary = async (req, res) => {
  const { employee_id, month, year } = req.body;
  // Fetch employee salary structure
  const [empRows] = await db.query('SELECT * FROM employees WHERE id=?', [employee_id]);
  if (empRows.length === 0) return res.status(404).json({ message: "Employee not found" });
  const emp = empRows[0];

  // Calculate working days
  const [attendanceRows] = await db.query(
    'SELECT COUNT(*) as present_days FROM attendance WHERE employee_id=? AND MONTH(date)=? AND YEAR(date)=? AND status="present"',
    [employee_id, month, year]
  );
  const present_days = attendanceRows[0].present_days;
  const total_days = 22; // Example: 22 working days in a month

  // Prorate salary based on attendance
  const gross_salary = emp.basic_salary + emp.hra + emp.da + emp.other_allowances;
  const salary_earned = Math.round((gross_salary * present_days) / total_days);

  // Deductions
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
};
