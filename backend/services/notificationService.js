const Notification = require('../models/Notification');
const { emitToUser } = require('./socketService');

/**
 * Persist a notification in MongoDB and push live via Socket.IO if connected.
 */
const createNotification = async ({
  recipient,
  title,
  message,
  type = 'SYSTEM',
  relatedItem = undefined,
  relatedClaim = undefined,
}) => {
  if (!recipient) return null;

  const notification = await Notification.create({
    recipient,
    title,
    message,
    type,
    relatedItem,
    relatedClaim,
  });

  const populated = await Notification.findById(notification._id)
    .populate('relatedItem', 'itemId title reportType status')
    .populate('relatedClaim', 'claimId status')
    .lean();

  emitToUser(recipient, 'notification:new', populated);
  return populated;
};

module.exports = { createNotification };
