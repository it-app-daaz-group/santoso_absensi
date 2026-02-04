const express = require('express');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');
const {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment
} = require('../controllers/departmentController');

const router = express.Router();

router.get('/', authenticateToken, getAllDepartments);
router.get('/:id', authenticateToken, getDepartmentById);
router.post('/', authenticateToken, authorizeRole(['ADMIN']), createDepartment);
router.put('/:id', authenticateToken, authorizeRole(['ADMIN']), updateDepartment);
router.delete('/:id', authenticateToken, authorizeRole(['ADMIN']), deleteDepartment);

module.exports = router;
