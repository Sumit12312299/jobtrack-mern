const mongoose = require('mongoose');

const STATUS_VALUES = ['Applied', 'Interview', 'Selected', 'Rejected'];

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [120, 'Company name cannot exceed 120 characters'],
    },
    role: {
      type: String,
      required: [true, 'Job role is required'],
      trim: true,
      maxlength: [120, 'Role cannot exceed 120 characters'],
    },
    salary: {
      type: String,
      trim: true,
      default: '',
      maxlength: [60, 'Salary cannot exceed 60 characters'],
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [120, 'Location cannot exceed 120 characters'],
    },
    status: {
      type: String,
      enum: {
        values: STATUS_VALUES,
        message: 'Status must be one of: Applied, Interview, Selected, Rejected',
      },
      default: 'Applied',
    },
    appliedDate: {
      type: Date,
      required: [true, 'Application date is required'],
      default: Date.now,
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ user: 1, company: 'text', role: 'text' });

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUS_VALUES = STATUS_VALUES;

