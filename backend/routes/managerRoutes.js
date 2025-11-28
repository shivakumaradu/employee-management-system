const express = require('express');
const router = express.Router();
const managerController = require('../controllers/managerController');
const { authenticateToken, authorize } = require('../middleware/auth');

// routes/managerRoutes.js
router.get('/employees', authenticateToken, authorize(['manager']), getAllEmployees);
router.get('/employees/:employee_id/attendance', authenticateToken, authorize(['manager']), getEmployeeAttendance);
router.get('/employees/:employee_id/leaves', authenticateToken, authorize(['manager']), getEmployeeLeaves);
router.post('/manager/calculate-salary', authenticateToken, authorize(['manager']), managerController.calculateSalary);
router.get('/manager/salary-slips', authenticateToken, authorize(['manager']), managerController.getAllSalarySlips);