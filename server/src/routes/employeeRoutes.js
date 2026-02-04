const express = require('express');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');
const { getEmployees, createEmployee, updateEmployee, deleteEmployee } = require('../controllers/employeeController');
const { getAllDepartments } = require('../controllers/departmentController');

const router = express.Router();

// Departments (helper route for dropdowns)
router.get('/departments', authenticateToken, getAllDepartments);

// Employees
router.get('/', authenticateToken, getEmployees);
router.post('/', authenticateToken, authorizeRole(['ADMIN']), createEmployee);
router.put('/:id', authenticateToken, authorizeRole(['ADMIN']), updateEmployee);
router.delete('/:id', authenticateToken, authorizeRole(['ADMIN']), deleteEmployee);

module.exports = router;
