const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { authenticateToken, authorize } = require('../middleware/auth');


router.put('/profile', authenticateToken, authorize(['employee']), updateProfile);
router.get('/employee/salary-slips', authenticateToken, authorize(['employee']), employeeController.getMySalarySlips);
router.get('/employee/salary-slip/:month/:year', authenticateToken, authorize(['employee']), employeeController.getMySalarySlip);

module.exports = router;

// routes/employeeRoutes.js
