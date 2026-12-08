const express = require('express');
const {
  createClaim,
  getMyClaims,
  getClaimsForItem,
  getClaimById,
  reviewClaim,
  addClaimMessage,
  confirmHandover,
} = require('../controllers/claimController');
const { authenticate } = require('../middleware/authMiddleware');
const { uploadSingleImage } = require('../middleware/uploadMiddleware');
const { sanitizeInputs, validateRequest } = require('../middleware/sanitizeMiddleware');
const {
  createClaimValidator,
  reviewClaimValidator,
  claimMessageValidator,
} = require('../utils/validators');

const router = express.Router();

router.use(authenticate);

router.get('/my', getMyClaims);
router.get('/item/:itemId', getClaimsForItem);
router.get('/:id', getClaimById);

router.post(
  '/',
  uploadSingleImage('evidence'),
  sanitizeInputs,
  createClaimValidator,
  validateRequest,
  createClaim
);

router.patch('/:id/review', reviewClaimValidator, validateRequest, reviewClaim);
router.post('/:id/messages', claimMessageValidator, validateRequest, addClaimMessage);
router.post('/:id/handover', confirmHandover);

module.exports = router;
