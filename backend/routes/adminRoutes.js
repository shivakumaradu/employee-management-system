// routes/adminRoutes.js
const express = require('express');
const router = express.Router();
const { getAllUsers } = require('../controllers/adminController');
const { authenticateToken, authorize } = require('../middleware/auth');

router.get('/users', authenticateToken, authorize(['admin']), getAllUsers);

module.exports = router;
