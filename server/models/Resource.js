const mongoose = require('mongoose');

const RESOURCE_CATEGORIES = [
  "Women's Rights",
  'Government Schemes',
  'Helplines',
  'Support Organizations',
];

function isValidHttpUrl(value) {
  if (!value) return true; // websiteLink is optional
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const resourceSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Resource title is required.'],
      trim: true,
      minlength: [3, 'Resource title must be at least 3 characters long.'],
      maxlength: [150, 'Resource title cannot exceed 150 characters.'],
    },
    category: {
      type: String,
      required: [true, 'Resource category is required.'],
      enum: {
        values: RESOURCE_CATEGORIES,
        message: 'Category must be one of the four verified portal categories.',
      },
    },
    description: {
      type: String,
      required: [true, 'Resource description is required.'],
      trim: true,
      minlength: [20, 'Description must be at least 20 characters long.'],
      maxlength: [4000, 'Description cannot exceed 4000 characters.'],
    },
    contactNumber: {
      type: String,
      trim: true,
      maxlength: [60, 'Contact number cannot exceed 60 characters.'],
      default: '',
    },
    websiteLink: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: isValidHttpUrl,
        message: 'Website link must be a valid URL starting with http:// or https://.',
      },
    },
    dateAdded: {
      type: Date,
      default: Date.now,
      immutable: true,
    },
  },
  {
    versionKey: false,
  }
);

// Compound index speeds up category filtering sorted by newest first
resourceSchema.index({ category: 1, dateAdded: -1 });

const Resource = mongoose.model('Resource', resourceSchema);

module.exports = {
  Resource,
  RESOURCE_CATEGORIES,
};
