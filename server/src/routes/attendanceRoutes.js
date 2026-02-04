const express = require('express');
const { authenticateToken } = require('../middleware/authMiddleware');
const { getMyAttendance, clockIn, clockOut } = require('../controllers/attendanceController');

const router = express.Router();

router.get('/me', authenticateToken, getMyAttendance);
router.post('/clock-in', authenticateToken, clockIn);
router.post('/clock-out', authenticateToken, clockOut);

module.exports = router;
