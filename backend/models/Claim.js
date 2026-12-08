const mongoose = require('mongoose');

const CLAIM_STATUSES = ['Pending', 'Under Review', 'Approved', 'Rejected', 'Completed'];

const claimMessageSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    senderRole: {
      type: String,
      enum: ['claimant', 'owner', 'admin'],
      required: true,
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const claimSchema = new mongoose.Schema(
  {
    claimId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    item: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Item',
      required: true,
      index: true,
    },
    claimant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    explanation: {
      type: String,
      required: [true, 'Explanation of ownership is required'],
      trim: true,
      minlength: [15, 'Explanation must be at least 15 characters'],
      maxlength: [2000, 'Explanation cannot exceed 2000 characters'],
    },
    verificationDetails: {
      type: String,
      required: [true, 'Distinguishing characteristics are required'],
      trim: true,
      minlength: [5, 'Please provide distinguishing characteristics'],
      maxlength: [1200, 'Verification details cannot exceed 1200 characters'],
    },
    additionalInfo: {
      type: String,
      trim: true,
      maxlength: [1000, 'Additional info cannot exceed 1000 characters'],
      default: '',
    },
    supportingEvidence: {
      url: {
        type: String,
        default: '',
      },
      publicId: {
        type: String,
        default: '',
      },
      note: {
        type: String,
        trim: true,
        maxlength: [300, 'Evidence note cannot exceed 300 characters'],
        default: '',
      },
    },
    status: {
      type: String,
      enum: CLAIM_STATUSES,
      default: 'Pending',
      index: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewNotes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Review notes cannot exceed 1000 characters'],
      default: '',
    },
    reviewedAt: {
      type: Date,
    },
    handoverConfirmations: {
      ownerConfirmed: {
        type: Boolean,
        default: false,
      },
      ownerConfirmedAt: {
        type: Date,
      },
      claimantConfirmed: {
        type: Boolean,
        default: false,
      },
      claimantConfirmedAt: {
        type: Date,
      },
    },
    messages: [claimMessageSchema],
  },
  {
    timestamps: true,
  }
);

claimSchema.index({ item: 1, claimant: 1 });
claimSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Claim', claimSchema);
module.exports.CLAIM_STATUSES = CLAIM_STATUSES;
