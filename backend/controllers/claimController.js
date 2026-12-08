const Item = require('../models/Item');
const Claim = require('../models/Claim');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { generateReferenceId } = require('../utils/idGenerator');
const { uploadImageBuffer } = require('../services/uploadService');
const { createNotification } = require('../services/notificationService');
const { logAudit } = require('../services/auditService');
const { emitToUser } = require('../services/socketService');
const { sendEmail } = require('../services/emailService');

/**
 * POST /api/claims
 */
const createClaim = asyncHandler(async (req, res) => {
  const { itemId, explanation, verificationDetails, additionalInfo, evidenceNote } = req.body;

  const item = await Item.findById(itemId).populate('reportedBy', 'name email');
  if (!item) {
    throw new ApiError(404, 'Referenced item report not found.');
  }

  if (item.reportedBy._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot submit a claim on your own reported item.');
  }

  if (['Recovered', 'Rejected', 'Pending Review'].includes(item.status)) {
    throw new ApiError(400, `Claims cannot be submitted when an item is ${item.status}.`);
  }

  const duplicate = await Claim.findOne({
    item: item._id,
    claimant: req.user._id,
    status: { $in: ['Pending', 'Under Review', 'Approved'] },
  });
  if (duplicate) {
    throw new ApiError(409, 'You already have an active claim on this item.');
  }

  let evidence = { url: '', publicId: '', note: evidenceNote || '' };
  if (req.file) {
    const uploaded = await uploadImageBuffer(req.file, 'findit/evidence');
    evidence = { ...uploaded, note: evidenceNote || '' };
  }

  const claim = await Claim.create({
    claimId: generateReferenceId('CLM'),
    item: item._id,
    claimant: req.user._id,
    explanation,
    verificationDetails,
    additionalInfo: additionalInfo || '',
    supportingEvidence: evidence,
    status: 'Pending',
  });

  if (item.status === 'Active') {
    item.status = 'Under Claim';
    await item.save();
  }

  const populated = await Claim.findById(claim._id)
    .populate('item', 'itemId title reportType category location status image eventDate reportedBy')
    .populate('claimant', 'name')
    .populate('reviewedBy', 'name');

  await createNotification({
    recipient: item.reportedBy._id,
    title: 'New Ownership Claim Received',
    message: `${req.user.name} submitted a claim (${claim.claimId}) for "${item.title}".`,
    type: 'NEW_CLAIM',
    relatedItem: item._id,
    relatedClaim: claim._id,
  });

  emitToUser(item.reportedBy._id, 'claim:updated', populated);

  await sendEmail({
    to: item.reportedBy.email,
    subject: `FindIt: New Claim (${claim.claimId}) on ${item.title}`,
    text: `Hello ${item.reportedBy.name},\n\nA new claim (${claim.claimId}) was submitted for your reported item "${item.title}" (${item.itemId}). Please log in to review the verification details.\n\nRegards,\nFindIt Team`,
  });

  await logAudit({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: 'CLAIM_SUBMITTED',
    targetType: 'Claim',
    targetId: claim.claimId,
    metadata: { itemId: item.itemId },
    req,
  });

  return sendSuccess(res, 201, 'Ownership claim submitted successfully.', { claim: populated });
});

/**
 * GET /api/claims/my
 */
const getMyClaims = asyncHandler(async (req, res) => {
  const { scope = 'all' } = req.query;
  const userId = req.user._id;

  let submitted = [];
  let received = [];

  if (scope === 'all' || scope === 'submitted') {
    submitted = await Claim.find({ claimant: userId })
      .populate({
        path: 'item',
        select: 'itemId title reportType category location status image eventDate reportedBy',
        populate: { path: 'reportedBy', select: 'name' },
      })
      .populate('claimant', 'name')
      .populate('reviewedBy', 'name')
      .populate('messages.sender', 'name')
      .sort({ createdAt: -1 });
  }

  if (scope === 'all' || scope === 'received') {
    const myItems = await Item.find({ reportedBy: userId }).select('_id');
    const myItemIds = myItems.map((i) => i._id);
    received = await Claim.find({ item: { $in: myItemIds } })
      .populate({
        path: 'item',
        select: 'itemId title reportType category location status image eventDate identifyingDetails reportedBy',
        populate: { path: 'reportedBy', select: 'name' },
      })
      .populate('claimant', 'name')
      .populate('reviewedBy', 'name')
      .populate('messages.sender', 'name')
      .sort({ createdAt: -1 });
  }

  return sendSuccess(res, 200, 'Claims fetched.', {
    submitted,
    received,
  });
});

/**
 * GET /api/claims/item/:itemId
 */
const getClaimsForItem = asyncHandler(async (req, res) => {
  const item = await Item.findById(req.params.itemId);
  if (!item) {
    throw new ApiError(404, 'Item report not found.');
  }

  const isOwner = item.reportedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'Only the report owner or an administrator can inspect all claims on this item.');
  }

  const claims = await Claim.find({ item: item._id })
    .populate('claimant', 'name')
    .populate('reviewedBy', 'name')
    .populate('messages.sender', 'name')
    .sort({ createdAt: -1 });

  return sendSuccess(res, 200, 'Item claims fetched.', { claims });
});

/**
 * GET /api/claims/:id
 */
const getClaimById = asyncHandler(async (req, res) => {
  const claim = await Claim.findById(req.params.id)
    .populate({
      path: 'item',
      select: 'itemId title reportType category location status image eventDate reportedBy custodyStatus',
      populate: { path: 'reportedBy', select: 'name' },
    })
    .populate('claimant', 'name')
    .populate('reviewedBy', 'name')
    .populate('messages.sender', 'name');

  if (!claim) {
    throw new ApiError(404, 'Claim not found.');
  }

  const isClaimant = claim.claimant._id.toString() === req.user._id.toString();
  const isOwner = claim.item.reportedBy._id.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isClaimant && !isOwner && !isAdmin) {
    throw new ApiError(403, 'Access denied to this claim.');
  }

  return sendSuccess(res, 200, 'Claim details fetched.', { claim });
});

/**
 * PATCH /api/claims/:id/review
 */
const reviewClaim = asyncHandler(async (req, res) => {
  const { status, reviewNotes = '' } = req.body;

  const claim = await Claim.findById(req.params.id)
    .populate('item')
    .populate('claimant', 'name email');

  if (!claim) {
    throw new ApiError(404, 'Claim not found.');
  }

  const isOwner = claim.item.reportedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'Only the item reporter or an administrator can review this claim.');
  }

  if (claim.status === 'Completed') {
    throw new ApiError(400, 'Completed claims cannot be modified.');
  }

  claim.status = status;
  claim.reviewNotes = reviewNotes;
  claim.reviewedBy = req.user._id;
  claim.reviewedAt = new Date();
  await claim.save();

  if (status === 'Approved' || status === 'Under Review') {
    if (claim.item.status !== 'Recovered') {
      claim.item.status = 'Under Claim';
      await claim.item.save();
    }
  } else if (status === 'Rejected') {
    const otherOpenClaims = await Claim.countDocuments({
      item: claim.item._id,
      _id: { $ne: claim._id },
      status: { $in: ['Pending', 'Under Review', 'Approved'] },
    });
    if (otherOpenClaims === 0 && claim.item.status === 'Under Claim') {
      claim.item.status = 'Active';
      await claim.item.save();
    }
  }

  const typeMap = {
    'Under Review': 'CLAIM_UNDER_REVIEW',
    Approved: 'CLAIM_APPROVED',
    Rejected: 'CLAIM_REJECTED',
  };

  await createNotification({
    recipient: claim.claimant._id,
    title: `Claim ${status}`,
    message: `Your claim (${claim.claimId}) for "${claim.item.title}" is now ${status}.${
      reviewNotes ? ` Note: ${reviewNotes}` : ''
    }`,
    type: typeMap[status] || 'SYSTEM',
    relatedItem: claim.item._id,
    relatedClaim: claim._id,
  });

  await sendEmail({
    to: claim.claimant.email,
    subject: `FindIt: Claim ${claim.claimId} ${status}`,
    text: `Hello ${claim.claimant.name},\n\nYour ownership claim (${claim.claimId}) for "${claim.item.title}" has been updated to: ${status}.\n${
      reviewNotes ? `Review notes: ${reviewNotes}\n` : ''
    }\nPlease log in to FindIt for next steps.\n\nRegards,\nFindIt Team`,
  });

  const populated = await Claim.findById(claim._id)
    .populate({
      path: 'item',
      select: 'itemId title reportType category location status image eventDate reportedBy',
      populate: { path: 'reportedBy', select: 'name' },
    })
    .populate('claimant', 'name')
    .populate('reviewedBy', 'name')
    .populate('messages.sender', 'name');

  emitToUser(claim.claimant._id, 'claim:updated', populated);
  emitToUser(claim.item.reportedBy, 'claim:updated', populated);

  await logAudit({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: 'CLAIM_REVIEWED',
    targetType: 'Claim',
    targetId: claim.claimId,
    metadata: { status, itemId: claim.item.itemId },
    req,
  });

  return sendSuccess(res, 200, `Claim status updated to ${status}.`, { claim: populated });
});

/**
 * POST /api/claims/:id/messages
 */
const addClaimMessage = asyncHandler(async (req, res) => {
  const { text } = req.body;
  const claim = await Claim.findById(req.params.id).populate('item');

  if (!claim) {
    throw new ApiError(404, 'Claim not found.');
  }

  const userId = req.user._id.toString();
  const isClaimant = claim.claimant.toString() === userId;
  const isOwner = claim.item.reportedBy.toString() === userId;
  const isAdmin = req.user.role === 'admin';

  if (!isClaimant && !isOwner && !isAdmin) {
    throw new ApiError(403, 'You are not a participant in this claim workflow.');
  }

  if (claim.status === 'Rejected') {
    throw new ApiError(400, 'Messaging is closed for rejected claims.');
  }

  const senderRole = isAdmin ? 'admin' : isOwner ? 'owner' : 'claimant';
  claim.messages.push({
    sender: req.user._id,
    senderRole,
    text: text.trim(),
    createdAt: new Date(),
  });
  await claim.save();

  const populated = await Claim.findById(claim._id)
    .populate({
      path: 'item',
      select: 'itemId title reportType category location status image eventDate reportedBy',
      populate: { path: 'reportedBy', select: 'name' },
    })
    .populate('claimant', 'name')
    .populate('reviewedBy', 'name')
    .populate('messages.sender', 'name');

  const notifyRecipient = isClaimant ? claim.item.reportedBy : claim.claimant;
  await createNotification({
    recipient: notifyRecipient,
    title: 'New Claim Message',
    message: `${req.user.name} sent a message regarding claim ${claim.claimId} ("${claim.item.title}").`,
    type: 'CLAIM_MESSAGE',
    relatedItem: claim.item._id,
    relatedClaim: claim._id,
  });

  emitToUser(claim.claimant, 'claim:updated', populated);
  emitToUser(claim.item.reportedBy, 'claim:updated', populated);

  return sendSuccess(res, 201, 'Message sent.', { claim: populated });
});

/**
 * POST /api/claims/:id/handover
 */
const confirmHandover = asyncHandler(async (req, res) => {
  const claim = await Claim.findById(req.params.id).populate('item');
  if (!claim) {
    throw new ApiError(404, 'Claim not found.');
  }

  if (claim.status !== 'Approved') {
    throw new ApiError(400, 'Handover confirmation is only available for approved claims.');
  }

  const userId = req.user._id.toString();
  const isClaimant = claim.claimant.toString() === userId;
  const isOwner = claim.item.reportedBy.toString() === userId;

  if (!isClaimant && !isOwner) {
    throw new ApiError(403, 'Only the item reporter or verified claimant can confirm handover.');
  }

  if (isOwner) {
    claim.handoverConfirmations.ownerConfirmed = true;
    claim.handoverConfirmations.ownerConfirmedAt = new Date();
  }
  if (isClaimant) {
    claim.handoverConfirmations.claimantConfirmed = true;
    claim.handoverConfirmations.claimantConfirmedAt = new Date();
  }

  const bothConfirmed =
    claim.handoverConfirmations.ownerConfirmed && claim.handoverConfirmations.claimantConfirmed;

  if (bothConfirmed) {
    claim.status = 'Completed';
    claim.item.status = 'Recovered';
    claim.item.recoveredAt = new Date();
    await claim.item.save();

    // Close any remaining pending/under-review claims for this item
    const otherClaims = await Claim.find({
      item: claim.item._id,
      _id: { $ne: claim._id },
      status: { $in: ['Pending', 'Under Review'] },
    });

    for (const other of otherClaims) {
      other.status = 'Rejected';
      other.reviewNotes = 'Item was recovered and handed over to the verified owner.';
      other.reviewedAt = new Date();
      await other.save();
      await createNotification({
        recipient: other.claimant,
        title: 'Claim Closed — Item Recovered',
        message: `The item "${claim.item.title}" has been recovered by its verified owner.`,
        type: 'ITEM_RECOVERED',
        relatedItem: claim.item._id,
        relatedClaim: other._id,
      });
    }

    await createNotification({
      recipient: claim.claimant,
      title: 'Recovery Completed',
      message: `Both parties confirmed handover for "${claim.item.title}" (${claim.claimId}). Item is now marked Recovered!`,
      type: 'ITEM_RECOVERED',
      relatedItem: claim.item._id,
      relatedClaim: claim._id,
    });
    await createNotification({
      recipient: claim.item.reportedBy,
      title: 'Recovery Completed',
      message: `Handover confirmed by both parties for "${claim.item.title}" (${claim.claimId}). Thank you for using FindIt!`,
      type: 'ITEM_RECOVERED',
      relatedItem: claim.item._id,
      relatedClaim: claim._id,
    });
  } else {
    const awaitingRecipient = isOwner ? claim.claimant : claim.item.reportedBy;
    await createNotification({
      recipient: awaitingRecipient,
      title: 'Handover Confirmation Pending Yours',
      message: `${req.user.name} confirmed the handover for "${claim.item.title}" (${claim.claimId}). Please confirm receipt/return to complete recovery.`,
      type: 'HANDOVER_CONFIRMED',
      relatedItem: claim.item._id,
      relatedClaim: claim._id,
    });
  }

  await claim.save();

  const populated = await Claim.findById(claim._id)
    .populate({
      path: 'item',
      select: 'itemId title reportType category location status image eventDate reportedBy',
      populate: { path: 'reportedBy', select: 'name' },
    })
    .populate('claimant', 'name')
    .populate('reviewedBy', 'name')
    .populate('messages.sender', 'name');

  emitToUser(claim.claimant, 'claim:updated', populated);
  emitToUser(claim.item.reportedBy, 'claim:updated', populated);

  await logAudit({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: bothConfirmed ? 'CLAIM_HANDOVER_COMPLETED' : 'CLAIM_HANDOVER_PARTIAL',
    targetType: 'Claim',
    targetId: claim.claimId,
    metadata: { itemId: claim.item.itemId, bothConfirmed },
    req,
  });

  return sendSuccess(
    res,
    200,
    bothConfirmed
      ? 'Handover confirmed by both parties. Item marked as Recovered!'
      : 'Your handover confirmation has been recorded. Waiting for the other party.',
    { claim: populated }
  );
});

module.exports = {
  createClaim,
  getMyClaims,
  getClaimsForItem,
  getClaimById,
  reviewClaim,
  addClaimMessage,
  confirmHandover,
};
