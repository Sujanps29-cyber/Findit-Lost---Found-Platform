const express = require('express');
const {
  getPublicStats,
  getItems,
  getMyItems,
  getUserDashboardSummary,
  getItemById,
  createItem,
  updateItem,
  markItemRecovered,
  deleteItem,
} = require('../controllers/itemController');
const { authenticate, optionalAuthenticate } = require('../middleware/authMiddleware');
const { uploadSingleImage } = require('../middleware/uploadMiddleware');
const { sanitizeInputs, validateRequest } = require('../middleware/sanitizeMiddleware');
const { createItemValidator, updateItemValidator } = require('../utils/validators');

const router = express.Router();

// Public stats & discovery
router.get('/public/stats', getPublicStats);
router.get('/', optionalAuthenticate, getItems);

// Authenticated user item routes (declared before /:id)
router.get('/my', authenticate, getMyItems);
router.get('/dashboard/summary', authenticate, getUserDashboardSummary);

router.post(
  '/',
  authenticate,
  uploadSingleImage('image'),
  sanitizeInputs,
  createItemValidator,
  validateRequest,
  createItem
);

router.get('/:id', optionalAuthenticate, getItemById);

router.patch(
  '/:id',
  authenticate,
  uploadSingleImage('image'),
  sanitizeInputs,
  updateItemValidator,
  validateRequest,
  updateItem
);

router.patch('/:id/recover', authenticate, markItemRecovered);
router.delete('/:id', authenticate, deleteItem);

module.exports = router;
