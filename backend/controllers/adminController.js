const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const AuditLog = require('../models/AuditLog');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { logAudit } = require('../services/auditService');
const { createNotification } = require('../services/notificationService');
const { deleteStoredImage } = require('../services/uploadService');

/**
 * GET /api/admin/overview
 */
const getAdminOverview = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    suspendedUsers,
    totalLost,
    totalFound,
    activeClaims,
    completedRecoveries,
    pendingReports,
    recentActivities,
    categoryStats,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ accountStatus: 'suspended' }),
    Item.countDocuments({ reportType: 'LOST' }),
    Item.countDocuments({ reportType: 'FOUND' }),
    Claim.countDocuments({ status: { $in: ['Pending', 'Under Review', 'Approved'] } }),
    Item.countDocuments({ status: 'Recovered' }),
    Item.countDocuments({ status: 'Pending Review' }),
    AuditLog.find().populate('actor', 'name email role').sort({ timestamp: -1 }).limit(12),
    Item.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  return sendSuccess(res, 200, 'Admin overview fetched.', {
    stats: {
      totalUsers,
      suspendedUsers,
      totalLost,
      totalFound,
      activeClaims,
      completedRecoveries,
      pendingReports,
    },
    categoryStats: categoryStats.map((c) => ({ category: c._id, count: c.count })),
    recentActivities,
  });
});

/**
 * GET /api/admin/users
 */
const getUsers = asyncHandler(async (req, res) => {
  const { q = '', status = '', role = '', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status && ['active', 'suspended'].includes(status)) filter.accountStatus = status;
  if (role && ['user', 'admin'].includes(role)) filter.role = role;
  if (q && q.trim()) {
    const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = { $regex: escaped, $options: 'i' };
    filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, 'Users fetched.', {
    users: users.map((u) => u.toSafeJSON()),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

/**
 * PATCH /api/admin/users/:id/status
 */
const updateUserStatus = asyncHandler(async (req, res) => {
  const { accountStatus } = req.body;
  if (!['active', 'suspended'].includes(accountStatus)) {
    throw new ApiError(400, 'Invalid account status.');
  }

  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, 'Administrators cannot suspend their own account.');
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  user.accountStatus = accountStatus;
  if (accountStatus === 'suspended') {
    user.refreshTokenHash = undefined;
  }
  await user.save();

  await logAudit({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: accountStatus === 'suspended' ? 'USER_SUSPENDED' : 'USER_ACTIVATED',
    targetType: 'User',
    targetId: user._id,
    metadata: { targetEmail: user.email },
    req,
  });

  return sendSuccess(res, 200, `User account ${accountStatus}.`, {
    user: user.toSafeJSON(),
  });
});

/**
 * GET /api/admin/items
 */
const getAllItemsAdmin = asyncHandler(async (req, res) => {
  const { q = '', reportType = '', status = '', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (reportType && ['LOST', 'FOUND'].includes(reportType)) filter.reportType = reportType;
  if (status) filter.status = status;
  if (q && q.trim()) {
    const escaped = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = { $regex: escaped, $options: 'i' };
    filter.$or = [{ title: regex }, { itemId: regex }, { location: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));

  const [items, total] = await Promise.all([
    Item.find(filter)
      .populate('reportedBy', 'name email phone accountStatus')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Item.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, 'Admin items fetched.', {
    items,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

/**
 * PATCH /api/admin/items/:id/moderate
 */
const moderateItem = asyncHandler(async (req, res) => {
  const { status, moderationNotes = '' } = req.body;
  const allowedStatuses = ['Active', 'Pending Review', 'Rejected', 'Recovered'];
  if (!allowedStatuses.includes(status)) {
    throw new ApiError(400, 'Invalid moderation status.');
  }

  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Item report not found.');
  }

  item.status = status;
  item.moderationNotes = moderationNotes;
  if (status === 'Recovered' && !item.recoveredAt) {
    item.recoveredAt = new Date();
  }
  await item.save();

  await createNotification({
    recipient: item.reportedBy,
    title: `Report Status Updated: ${status}`,
    message: `An administrator updated "${item.title}" (${item.itemId}) to ${status}.${
      moderationNotes ? ` Reason: ${moderationNotes}` : ''
    }`,
    type: 'REPORT_STATUS',
    relatedItem: item._id,
  });

  await logAudit({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: 'ITEM_MODERATED',
    targetType: 'Item',
    targetId: item.itemId,
    metadata: { status, moderationNotes },
    req,
  });

  const populated = await Item.findById(item._id).populate('reportedBy', 'name email');
  return sendSuccess(res, 200, `Item status updated to ${status}.`, { item: populated });
});

/**
 * DELETE /api/admin/items/:id
 */
const deleteItemAdmin = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Item report not found.');
  }

  await Claim.deleteMany({ item: item._id });
  if (item.image?.publicId) {
    await deleteStoredImage(item.image.publicId);
  }

  await createNotification({
    recipient: item.reportedBy,
    title: 'Report Removed by Moderation',
    message: `Your report "${item.title}" (${item.itemId}) was removed by platform moderation.`,
    type: 'REPORT_STATUS',
  });

  await item.deleteOne();

  await logAudit({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: 'ADMIN_ITEM_DELETED',
    targetType: 'Item',
    targetId: item.itemId,
    req,
  });

  return sendSuccess(res, 200, 'Item removed by administrator.');
});

/**
 * GET /api/admin/claims
 */
const getAllClaimsAdmin = asyncHandler(async (req, res) => {
  const { status = '', page = 1, limit = 20 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));

  const [claims, total] = await Promise.all([
    Claim.find(filter)
      .populate({
        path: 'item',
        select: 'itemId title reportType category location status reportedBy',
        populate: { path: 'reportedBy', select: 'name email' },
      })
      .populate('claimant', 'name email phone')
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Claim.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, 'Admin claims fetched.', {
    claims,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

/**
 * GET /api/admin/audit-logs
 */
const getAuditLogs = asyncHandler(async (req, res) => {
  const { targetType = '', action = '', page = 1, limit = 30 } = req.query;
  const filter = {};
  if (targetType) filter.targetType = targetType;
  if (action) {
    const escaped = action.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.action = { $regex: escaped, $options: 'i' };
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 30));

  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .populate('actor', 'name email role')
      .sort({ timestamp: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    AuditLog.countDocuments(filter),
  ]);

  return sendSuccess(res, 200, 'Audit logs fetched.', {
    logs,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

module.exports = {
  getAdminOverview,
  getUsers,
  updateUserStatus,
  getAllItemsAdmin,
  moderateItem,
  deleteItemAdmin,
  getAllClaimsAdmin,
  getAuditLogs,
};
