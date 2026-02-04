const express = require('express');
const { getSettings, updateSettings } = require('../controllers/settingsController');
const { authenticateToken, authorizeRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authenticateToken, getSettings);
router.put('/', authenticateToken, authorizeRole(['ADMIN']), updateSettings);

module.exports = router;
