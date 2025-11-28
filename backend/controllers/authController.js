const db = require('../db');
// controllers/authController.js
exports.resetPassword = async (req, res) => {
  const { username, newPassword } = req.body;
  const hash = await bcrypt.hash(newPassword, 10);
  await db.query('UPDATE users SET password=? WHERE username=?', [hash, username]);
  res.json({ message: 'Password reset' });
};
