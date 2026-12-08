const express = require('express');
const {
  getAdminOverview,
  getUsers,
  updateUserStatus,
  getAllItemsAdmin,
  moderateItem,
  deleteItemAdmin,
  getAllClaimsAdmin,
  getAuditLogs,
} = require('../controllers/adminController');
const { authenticate } = require('../middleware/authMiddleware');
const { requireRole } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(authenticate, requireRole('admin'));

router.get('/overview', getAdminOverview);
router.get('/users', getUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/items', getAllItemsAdmin);
router.patch('/items/:id/moderate', moderateItem);
router.delete('/items/:id', deleteItemAdmin);
router.get('/claims', getAllClaimsAdmin);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
