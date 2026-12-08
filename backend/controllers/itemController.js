const mongoose = require('mongoose');
const Item = require('../models/Item');
const Claim = require('../models/Claim');
const Notification = require('../models/Notification');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { generateReferenceId } = require('../utils/idGenerator');
const { uploadImageBuffer, deleteStoredImage } = require('../services/uploadService');
const { logAudit } = require('../services/auditService');
const { createNotification } = require('../services/notificationService');

/**
 * Sanitize item response to protect sensitive identifying clues on FOUND items
 * and never expose private contact details of reporters publicly.
 */
const serializeItemForViewer = (itemDoc, viewer = null) => {
  const item = itemDoc.toObject ? itemDoc.toObject() : { ...itemDoc };
  const reporterId = item.reportedBy?._id
    ? item.reportedBy._id.toString()
    : item.reportedBy?.toString();
  const viewerId = viewer?._id?.toString();
  const isOwner = Boolean(viewerId && reporterId && viewerId === reporterId);
  const isAdmin = viewer?.role === 'admin';

  // Publicly show only reporter display name (never email or phone)
  const safeReporter = item.reportedBy?.name
    ? {
        id: reporterId,
        name: item.reportedBy.name,
      }
    : { id: reporterId, name: 'Community Member' };

  const hideClues = item.reportType === 'FOUND' && !isOwner && !isAdmin;

  return {
    ...item,
    reportedBy: safeReporter,
    identifyingDetails: hideClues ? undefined : item.identifyingDetails,
    identifyingDetailsProtected: hideClues && Boolean(item.identifyingDetails),
    contactPreferences: isOwner || isAdmin ? item.contactPreferences : undefined,
    isOwner,
  };
};

/**
 * GET /api/items/public/stats
 */
const getPublicStats = asyncHandler(async (req, res) => {
  const [totalLost, totalFound, totalRecovered, activeReports, totalClaimsResolved, categoryBreakdown] =
    await Promise.all([
      Item.countDocuments({ reportType: 'LOST', status: { $ne: 'Rejected' } }),
      Item.countDocuments({ reportType: 'FOUND', status: { $ne: 'Rejected' } }),
      Item.countDocuments({ status: 'Recovered' }),
      Item.countDocuments({ status: { $in: ['Active', 'Under Claim'] } }),
      Claim.countDocuments({ status: 'Completed' }),
      Item.aggregate([
        { $match: { status: { $ne: 'Rejected' } } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

  const totalReports = totalLost + totalFound;
  const recoveryRate = totalReports > 0 ? Math.round((totalRecovered / totalReports) * 100) : 0;

  return sendSuccess(res, 200, 'Platform statistics fetched.', {
    totalReports,
    totalLost,
    totalFound,
    totalRecovered,
    activeReports,
    totalClaimsResolved,
    recoveryRate,
    categoryBreakdown: categoryBreakdown.map((c) => ({ category: c._id, count: c.count })),
  });
});

/**
 * GET /api/items
 */
const getItems = asyncHandler(async (req, res) => {
  const {
    q = '',
    reportType = '',
    category = '',
    location = '',
    status = '',
    fromDate = '',
    toDate = '',
    sort = 'latest',
    page = 1,
    limit = 12,
  } = req.query;

  const filter = {
    status: { $nin: ['Pending Review', 'Rejected'] },
  };

  if (reportType && ['LOST', 'FOUND'].includes(reportType.toUpperCase())) {
    filter.reportType = reportType.toUpperCase();
  }
  if (category && category !== 'All') {
    filter.category = category;
  }
  if (status && ['Active', 'Under Claim', 'Recovered'].includes(status)) {
    filter.status = status;
  }
  if (location && location.trim()) {
    const escapedLoc = location.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.location = { $regex: escapedLoc, $options: 'i' };
  }
  if (fromDate || toDate) {
    filter.eventDate = {};
    if (fromDate) filter.eventDate.$gte = new Date(fromDate);
    if (toDate) {
      const end = new Date(toDate);
      end.setHours(23, 59, 59, 999);
      filter.eventDate.$lte = end;
    }
  }
  if (q && q.trim()) {
    const escapedQ = q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = { $regex: escapedQ, $options: 'i' };
    filter.$or = [{ title: regex }, { description: regex }, { location: regex }, { itemId: regex }];
  }

  let sortObj = { createdAt: -1 };
  if (sort === 'oldest') sortObj = { createdAt: 1 };
  if (sort === 'eventDate') sortObj = { eventDate: -1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(48, Math.max(1, parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [items, total] = await Promise.all([
    Item.find(filter)
      .populate('reportedBy', 'name')
      .sort(sortObj)
      .skip(skip)
      .limit(limitNum),
    Item.countDocuments(filter),
  ]);

  const serialized = items.map((item) => serializeItemForViewer(item, req.user));

  return sendSuccess(res, 200, 'Items fetched.', {
    items: serialized,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

/**
 * GET /api/items/my
 */
const getMyItems = asyncHandler(async (req, res) => {
  const { tab = 'all' } = req.query;
  const filter = { reportedBy: req.user._id };

  if (tab === 'lost') filter.reportType = 'LOST';
  if (tab === 'found') filter.reportType = 'FOUND';
  if (tab === 'recovered') filter.status = 'Recovered';

  const items = await Item.find(filter).populate('reportedBy', 'name').sort({ createdAt: -1 });
  const itemIds = items.map((i) => i._id);

  const claimCounts = await Claim.aggregate([
    { $match: { item: { $in: itemIds } } },
    {
      $group: {
        _id: '$item',
        totalClaims: { $sum: 1 },
        pendingClaims: {
          $sum: { $cond: [{ $in: ['$status', ['Pending', 'Under Review']] }, 1, 0] },
        },
      },
    },
  ]);

  const countMap = new Map(claimCounts.map((c) => [c._id.toString(), c]));

  const serialized = items.map((item) => {
    const counts = countMap.get(item._id.toString()) || { totalClaims: 0, pendingClaims: 0 };
    return {
      ...serializeItemForViewer(item, req.user),
      claimsSummary: {
        total: counts.totalClaims,
        pending: counts.pendingClaims,
      },
    };
  });

  return sendSuccess(res, 200, 'My reports fetched.', { items: serialized });
});

/**
 * GET /api/items/dashboard/summary
 */
const getUserDashboardSummary = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);

  const [
    myLostCount,
    myFoundCount,
    myRecoveredCount,
    mySubmittedActiveClaims,
    myItems,
    myClaims,
    recentNotifications,
    unreadNotifications,
  ] = await Promise.all([
    Item.countDocuments({ reportedBy: userId, reportType: 'LOST' }),
    Item.countDocuments({ reportedBy: userId, reportType: 'FOUND' }),
    Item.countDocuments({ reportedBy: userId, status: 'Recovered' }),
    Claim.countDocuments({
      claimant: userId,
      status: { $in: ['Pending', 'Under Review', 'Approved'] },
    }),
    Item.find({ reportedBy: userId }).sort({ createdAt: -1 }).limit(6).populate('reportedBy', 'name'),
    Claim.find({ claimant: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('item', 'itemId title reportType category location status image'),
    Notification.find({ recipient: userId }).sort({ createdAt: -1 }).limit(6),
    Notification.countDocuments({ recipient: userId, isRead: false }),
  ]);

  const myItemIds = (await Item.find({ reportedBy: userId }).select('_id')).map((i) => i._id);
  const incomingActiveClaims = await Claim.countDocuments({
    item: { $in: myItemIds },
    status: { $in: ['Pending', 'Under Review', 'Approved'] },
  });

  // Activity breakdown for last 6 months from user's reports + claims
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const monthlyItems = await Item.aggregate([
    { $match: { reportedBy: userId, createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          reportType: '$reportType',
        },
        count: { $sum: 1 },
      },
    },
  ]);

  const months = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const yr = d.getFullYear();
    const mo = d.getMonth() + 1;
    const label = d.toLocaleString('en-US', { month: 'short' });
    const lostEntry = monthlyItems.find(
      (m) => m._id.year === yr && m._id.month === mo && m._id.reportType === 'LOST'
    );
    const foundEntry = monthlyItems.find(
      (m) => m._id.year === yr && m._id.month === mo && m._id.reportType === 'FOUND'
    );
    months.push({
      label,
      lost: lostEntry ? lostEntry.count : 0,
      found: foundEntry ? foundEntry.count : 0,
    });
  }

  return sendSuccess(res, 200, 'Dashboard summary fetched.', {
    stats: {
      myLostCount,
      myFoundCount,
      activeClaimsCount: mySubmittedActiveClaims + incomingActiveClaims,
      mySubmittedActiveClaims,
      incomingActiveClaims,
      myRecoveredCount,
      unreadNotifications,
    },
    chartData: months,
    recentLostItems: myItems
      .filter((i) => i.reportType === 'LOST')
      .map((i) => serializeItemForViewer(i, req.user)),
    recentFoundItems: myItems
      .filter((i) => i.reportType === 'FOUND')
      .map((i) => serializeItemForViewer(i, req.user)),
    recentClaims: myClaims,
    recentNotifications,
  });
});

/**
 * GET /api/items/:id
 */
const getItemById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { itemId: id };

  const item = await Item.findOne(query).populate('reportedBy', 'name');
  if (!item) {
    throw new ApiError(404, 'Item report not found.');
  }

  const isOwner = req.user && item.reportedBy?._id?.toString() === req.user._id.toString();
  const isAdmin = req.user?.role === 'admin';

  if (['Pending Review', 'Rejected'].includes(item.status) && !isOwner && !isAdmin) {
    throw new ApiError(404, 'Item report is not publicly available.');
  }

  const [claimsCount, myExistingClaim] = await Promise.all([
    Claim.countDocuments({ item: item._id }),
    req.user
      ? Claim.findOne({ item: item._id, claimant: req.user._id }).select('claimId status createdAt')
      : null,
  ]);

  return sendSuccess(res, 200, 'Item details fetched.', {
    item: serializeItemForViewer(item, req.user),
    claimsCount,
    myExistingClaim,
  });
});

/**
 * POST /api/items
 */
const createItem = asyncHandler(async (req, res) => {
  const {
    title,
    category,
    reportType,
    description,
    location,
    eventDate,
    approximateTime,
    identifyingDetails,
    contactPreferences,
    custodyStatus,
  } = req.body;

  let uploadedImage = { url: '', publicId: '' };
  if (req.file) {
    uploadedImage = await uploadImageBuffer(req.file, 'findit/items');
  }

  const prefix = reportType === 'LOST' ? 'LST' : 'FND';
  const itemId = generateReferenceId(prefix);

  const item = await Item.create({
    itemId,
    title,
    category,
    reportType,
    description,
    image: uploadedImage,
    location,
    eventDate: new Date(eventDate),
    approximateTime: approximateTime || '',
    identifyingDetails: identifyingDetails || '',
    contactPreferences:
      reportType === 'LOST'
        ? contactPreferences || 'In-platform secure messaging'
        : 'In-platform verified claim workflow',
    custodyStatus: reportType === 'FOUND' ? custodyStatus || 'With Finder' : '',
    status: 'Active',
    reportedBy: req.user._id,
  });

  const populated = await Item.findById(item._id).populate('reportedBy', 'name');

  await logAudit({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: 'ITEM_CREATED',
    targetType: 'Item',
    targetId: item.itemId,
    metadata: { reportType: item.reportType, category: item.category },
    req,
  });

  return sendSuccess(res, 201, `${reportType === 'LOST' ? 'Lost' : 'Found'} item reported successfully.`, {
    item: serializeItemForViewer(populated, req.user),
  });
});

/**
 * PATCH /api/items/:id
 */
const updateItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Item report not found.');
  }

  const isOwner = item.reportedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to edit this report.');
  }

  const allowedFields = [
    'title',
    'category',
    'description',
    'location',
    'eventDate',
    'approximateTime',
    'identifyingDetails',
    'contactPreferences',
    'custodyStatus',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      item[field] = field === 'eventDate' ? new Date(req.body[field]) : req.body[field];
    }
  }

  if (req.file) {
    if (item.image?.publicId) {
      await deleteStoredImage(item.image.publicId);
    }
    item.image = await uploadImageBuffer(req.file, 'findit/items');
  }

  await item.save();
  const populated = await Item.findById(item._id).populate('reportedBy', 'name');

  await logAudit({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: 'ITEM_UPDATED',
    targetType: 'Item',
    targetId: item.itemId,
    req,
  });

  return sendSuccess(res, 200, 'Item report updated successfully.', {
    item: serializeItemForViewer(populated, req.user),
  });
});

/**
 * PATCH /api/items/:id/recover
 */
const markItemRecovered = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Item report not found.');
  }

  const isOwner = item.reportedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to update this report status.');
  }

  if (item.status === 'Recovered') {
    return sendSuccess(res, 200, 'Item is already marked as recovered.', {
      item: serializeItemForViewer(item, req.user),
    });
  }

  item.status = 'Recovered';
  item.recoveredAt = new Date();
  await item.save();

  const openClaims = await Claim.find({
    item: item._id,
    status: { $in: ['Pending', 'Under Review'] },
  });

  for (const claim of openClaims) {
    claim.status = 'Rejected';
    claim.reviewNotes = 'Item was marked as recovered by the reporter.';
    claim.reviewedAt = new Date();
    await claim.save();
    await createNotification({
      recipient: claim.claimant,
      title: 'Item Marked as Recovered',
      message: `The item "${item.title}" (${item.itemId}) was marked as recovered.`,
      type: 'ITEM_RECOVERED',
      relatedItem: item._id,
      relatedClaim: claim._id,
    });
  }

  await logAudit({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: 'ITEM_MARKED_RECOVERED',
    targetType: 'Item',
    targetId: item.itemId,
    req,
  });

  const populated = await Item.findById(item._id).populate('reportedBy', 'name');
  return sendSuccess(res, 200, 'Item marked as recovered.', {
    item: serializeItemForViewer(populated, req.user),
  });
});

/**
 * DELETE /api/items/:id
 */
const deleteItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) {
    throw new ApiError(404, 'Item report not found.');
  }

  const isOwner = item.reportedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not authorized to delete this report.');
  }

  const activeClaims = await Claim.find({
    item: item._id,
    status: { $in: ['Pending', 'Under Review', 'Approved'] },
  });

  for (const claim of activeClaims) {
    await createNotification({
      recipient: claim.claimant,
      title: 'Report Removed',
      message: `The report for "${item.title}" (${item.itemId}) was removed.`,
      type: 'REPORT_STATUS',
    });
  }

  await Claim.deleteMany({ item: item._id });
  if (item.image?.publicId) {
    await deleteStoredImage(item.image.publicId);
  }
  await item.deleteOne();

  await logAudit({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: 'ITEM_DELETED',
    targetType: 'Item',
    targetId: item.itemId,
    req,
  });

  return sendSuccess(res, 200, 'Item report deleted successfully.');
});

module.exports = {
  getPublicStats,
  getItems,
  getMyItems,
  getUserDashboardSummary,
  getItemById,
  createItem,
  updateItem,
  markItemRecovered,
  deleteItem,
  serializeItemForViewer,
};
