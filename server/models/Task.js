const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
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
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: 250,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000,
    },
    checklistGroup: {
      type: String,
      default: 'General',
      trim: true,
      maxlength: 150,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    sourceType: {
      type: String,
      enum: ['document', 'general_guidance', 'manual'],
      default: 'manual',
    },
    pageNumber: {
      type: Number,
      default: null,
    },
    completed: {
      type: Boolean,
      default: false,
      index: true,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

taskSchema.index({ userId: 1, completed: 1, dueDate: 1 });

module.exports = mongoose.model('Task', taskSchema);
