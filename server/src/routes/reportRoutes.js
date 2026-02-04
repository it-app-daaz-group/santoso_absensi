const express = require('express');
const { getAttendanceReport } = require('../controllers/reportController');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authenticateToken, authorizeRole(['ADMIN']), getAttendanceReport);

module.exports = router;
