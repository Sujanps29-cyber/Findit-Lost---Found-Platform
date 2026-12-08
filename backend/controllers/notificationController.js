const Notification = require('../models/Notification');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorMiddleware');

/**
 * GET /api/notifications
 */
const getNotifications = asyncHandler(async (req, res) => {
  const { unreadOnly = 'false', limit = 30 } = req.query;
  const filter = { recipient: req.user._id };
  if (unreadOnly === 'true') filter.isRead = false;

  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 30));

  const [notifications, unreadCount] = await Promise.all([
    Notification.find(filter)
      .populate('relatedItem', 'itemId title reportType status')
      .populate('relatedClaim', 'claimId status')
      .sort({ createdAt: -1 })
      .limit(limitNum),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
  ]);

  return sendSuccess(res, 200, 'Notifications fetched.', {
    notifications,
    unreadCount,
  });
});

/**
 * PATCH /api/notifications/:id/read
 */
const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw new ApiError(404, 'Notification not found.');
  }

  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });

  return sendSuccess(res, 200, 'Notification marked as read.', {
    notification,
    unreadCount,
  });
});

/**
 * PATCH /api/notifications/read-all
 */
const markAllNotificationsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true });
  return sendSuccess(res, 200, 'All notifications marked as read.', { unreadCount: 0 });
});

module.exports = {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
