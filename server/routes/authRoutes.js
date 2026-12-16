const express = require('express');
const { getCurrentAdmin, loginAdmin } = require('../controllers/authController');
const { authenticateAdmin, authorizeAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Public admin login endpoint (no public registration route by design)
router.post('/login', loginAdmin);

// Protected session verification endpoint
router.get('/me', authenticateAdmin, authorizeAdmin, getCurrentAdmin);

module.exports = router;
