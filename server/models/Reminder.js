const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Reminder title is required'],
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1500,
    },
    reminderDate: {
      type: Date,
      required: [true, 'Reminder date is required'],
      index: true,
    },
    intervals: {
      type: [Number],
      default: [30, 7, 1],
    },
    recurring: {
      type: String,
      enum: ['none', 'monthly', 'quarterly', 'yearly'],
      default: 'none',
    },
    status: {
      type: String,
      enum: ['upcoming', 'due', 'overdue', 'completed'],
      default: 'upcoming',
      index: true,
    },
    emailEnabled: {
      type: Boolean,
      default: true,
    },
    inAppEnabled: {
      type: Boolean,
      default: true,
    },
    source: {
      type: String,
      enum: ['verified_document', 'manual'],
      default: 'manual',
    },
    sentIntervals: {
      type: [
        {
          key: { type: String, required: true },
          sentAt: { type: Date, default: Date.now },
          emailStatus: {
            type: String,
            enum: ['sent', 'skipped', 'failed'],
            default: 'skipped',
          },
        },
      ],
      default: [],
    },
    lastTriggeredAt: {
      type: Date,
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    history: {
      type: [
        {
          action: { type: String, required: true },
          note: { type: String, default: '' },
          timestamp: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

reminderSchema.index({ userId: 1, status: 1, reminderDate: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);
