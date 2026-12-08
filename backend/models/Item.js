const mongoose = require('mongoose');

const ITEM_CATEGORIES = [
  'Electronics',
  'Documents and ID Cards',
  'Bags and Wallets',
  'Keys',
  'Accessories',
  'Clothing',
  'Books and Stationery',
  'Other',
];

const ITEM_STATUSES = [
  'Active',
  'Under Claim',
  'Recovered',
  'Pending Review',
  'Rejected',
];

const CUSTODY_STATUSES = [
  'With Finder',
  'Campus Security / Lost & Found Desk',
  'Local Police / Authority',
  'Safe Storage Facility',
];

const itemSchema = new mongoose.Schema(
  {
    itemId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      minlength: [2, 'Item name must be at least 2 characters'],
      maxlength: [120, 'Item name cannot exceed 120 characters'],
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Detailed description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ITEM_CATEGORIES,
      index: true,
    },
    reportType: {
      type: String,
      required: [true, 'Report type is required'],
      enum: ['LOST', 'FOUND'],
      index: true,
    },
    image: {
      url: {
        type: String,
        default: '',
      },
      publicId: {
        type: String,
        default: '',
      },
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      maxlength: [160, 'Location cannot exceed 160 characters'],
      index: true,
    },
    eventDate: {
      type: Date,
      required: [true, 'Date is required'],
      index: true,
    },
    approximateTime: {
      type: String,
      trim: true,
      maxlength: [60, 'Approximate time cannot exceed 60 characters'],
      default: '',
    },
    identifyingDetails: {
      type: String,
      trim: true,
      maxlength: [1000, 'Identifying details cannot exceed 1000 characters'],
      default: '',
    },
    contactPreferences: {
      type: String,
      trim: true,
      maxlength: [200, 'Contact preferences cannot exceed 200 characters'],
      default: 'In-platform secure messaging',
    },
    custodyStatus: {
      type: String,
      enum: [...CUSTODY_STATUSES, ''],
      default: '',
    },
    status: {
      type: String,
      enum: ITEM_STATUSES,
      default: 'Active',
      index: true,
    },
    moderationNotes: {
      type: String,
      trim: true,
      default: '',
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    recoveredAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

itemSchema.index({ title: 'text', description: 'text', location: 'text', category: 'text' });
itemSchema.index({ reportType: 1, status: 1, createdAt: -1 });
itemSchema.index({ category: 1, location: 1 });

module.exports = mongoose.model('Item', itemSchema);
module.exports.ITEM_CATEGORIES = ITEM_CATEGORIES;
module.exports.ITEM_STATUSES = ITEM_STATUSES;
module.exports.CUSTODY_STATUSES = CUSTODY_STATUSES;
