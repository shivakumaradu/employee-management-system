const db = require('../db');
// controllers/adminController.js
exports.getAllUsers = async (req, res) => {
  const [rows] = await db.query('SELECT id, username, role FROM users');
  res.json(rows);
};
