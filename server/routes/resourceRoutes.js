const express = require('express');
const {
  createResource,
  deleteResource,
  getAllResources,
  getResourceById,
  updateResource,
} = require('../controllers/resourceController');
const { authenticateAdmin, authorizeAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Public visitor routes (no login required)
router.get('/', getAllResources);
router.get('/:id', getResourceById);

// Protected admin management routes (require valid JWT + admin role)
router.post('/', authenticateAdmin, authorizeAdmin, createResource);
router.put('/:id', authenticateAdmin, authorizeAdmin, updateResource);
router.delete('/:id', authenticateAdmin, authorizeAdmin, deleteResource);

module.exports = router;
