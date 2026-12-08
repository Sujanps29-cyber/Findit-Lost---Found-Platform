const { body, param } = require('express-validator');
const { ITEM_CATEGORIES, CUSTODY_STATUSES } = require('../models/Item');
const { CLAIM_STATUSES } = require('../models/Claim');

const registerValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Full name must be between 2 and 80 characters'),
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please enter a valid email address'),
  body('phone')
    .trim()
    .matches(/^[+\d\s()-]{7,20}$/)
    .withMessage('Please enter a valid phone number (7-20 digits)'),
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/\d/)
    .withMessage('Password must contain at least one number'),
  body('confirmPassword')
    .custom((value, { req }) => value === req.body.password)
    .withMessage('Passwords do not match'),
  body('termsAccepted')
    .custom((value) => value === true || value === 'true')
    .withMessage('You must accept the Terms of Service and Privacy Policy'),
];

const loginValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Please enter a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
];

const forgotPasswordValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Please enter a valid email address'),
];

const resetPasswordValidator = [
  body('token').trim().notEmpty().withMessage('Reset token is required'),
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be at least 8 characters long')
    .matches(/[a-z]/)
    .withMessage('Password must contain at least one lowercase letter')
    .matches(/[A-Z]/)
    .withMessage('Password must contain at least one uppercase letter')
    .matches(/\d/)
    .withMessage('Password must contain at least one number'),
];

const createItemValidator = [
  body('title')
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Item name must be between 2 and 120 characters'),
  body('category')
    .isIn(ITEM_CATEGORIES)
    .withMessage('Please select a valid category'),
  body('reportType')
    .isIn(['LOST', 'FOUND'])
    .withMessage('Report type must be LOST or FOUND'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('location')
    .trim()
    .isLength({ min: 2, max: 160 })
    .withMessage('Location must be between 2 and 160 characters'),
  body('eventDate')
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('approximateTime').optional().trim().isLength({ max: 60 }),
  body('identifyingDetails').optional().trim().isLength({ max: 1000 }),
  body('contactPreferences').optional().trim().isLength({ max: 200 }),
  body('custodyStatus')
    .optional({ checkFalsy: true })
    .isIn(CUSTODY_STATUSES)
    .withMessage('Please select a valid custody status'),
];

const updateItemValidator = [
  param('id').isMongoId().withMessage('Invalid item ID'),
  body('title').optional().trim().isLength({ min: 2, max: 120 }),
  body('category').optional().isIn(ITEM_CATEGORIES),
  body('description').optional().trim().isLength({ min: 10, max: 2000 }),
  body('location').optional().trim().isLength({ min: 2, max: 160 }),
  body('eventDate').optional().isISO8601(),
  body('approximateTime').optional().trim().isLength({ max: 60 }),
  body('identifyingDetails').optional().trim().isLength({ max: 1000 }),
  body('contactPreferences').optional().trim().isLength({ max: 200 }),
  body('custodyStatus').optional({ checkFalsy: true }).isIn(CUSTODY_STATUSES),
];

const createClaimValidator = [
  body('itemId').isMongoId().withMessage('Valid item ID is required'),
  body('explanation')
    .trim()
    .isLength({ min: 15, max: 2000 })
    .withMessage('Explanation of ownership must be at least 15 characters'),
  body('verificationDetails')
    .trim()
    .isLength({ min: 5, max: 1200 })
    .withMessage('Please provide distinguishing characteristics (at least 5 characters)'),
  body('additionalInfo').optional().trim().isLength({ max: 1000 }),
  body('evidenceNote').optional().trim().isLength({ max: 300 }),
];

const reviewClaimValidator = [
  param('id').isMongoId().withMessage('Invalid claim ID'),
  body('status')
    .isIn(['Under Review', 'Approved', 'Rejected'])
    .withMessage('Invalid review status'),
  body('reviewNotes').optional().trim().isLength({ max: 1000 }),
];

const claimMessageValidator = [
  param('id').isMongoId().withMessage('Invalid claim ID'),
  body('text')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Message must be between 1 and 1000 characters'),
];

module.exports = {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  createItemValidator,
  updateItemValidator,
  createClaimValidator,
  reviewClaimValidator,
  claimMessageValidator,
  CLAIM_STATUSES,
};
