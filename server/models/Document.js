const mongoose = require('mongoose');

const DOCUMENT_CATEGORIES = [
  'Educational',
  'Financial',
  'Government',
  'Personal',
  'Vehicle',
  'Property',
  'Others',
];

const extractedFieldSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    value: { type: String, default: '', trim: true },
    confidence: {
      type: String,
      enum: ['high', 'medium', 'low'],
      default: 'medium',
    },
    pageNumber: { type: Number, default: 1 },
    isUncertain: { type: Boolean, default: false },
    verified: { type: Boolean, default: false },
  },
  { _id: true }
);

const importantDateSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true },
    date: { type: Date, default: null },
    dateText: { type: String, default: '', trim: true },
    type: {
      type: String,
      enum: ['expiry', 'deadline', 'due', 'start', 'issued', 'other'],
      default: 'other',
    },
    pageNumber: { type: Number, default: 1 },
    isUncertain: { type: Boolean, default: false },
    verified: { type: Boolean, default: false },
    reminderCreated: { type: Boolean, default: false },
    reminderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reminder', default: null },
  },
  { _id: true }
);

const suggestedActionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    dueDate: { type: Date, default: null },
    sourceType: {
      type: String,
      enum: ['document', 'general_guidance'],
      default: 'document',
    },
    pageNumber: { type: Number, default: null },
    addedToChecklist: { type: Boolean, default: false },
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
  },
  { _id: true }
);

const translationBlockSchema = new mongoose.Schema(
  {
    summary: { type: String, default: '' },
    explanation: { type: String, default: '' },
    keyPoints: { type: [String], default: [] },
    generatedAt: { type: Date, default: null },
  },
  { _id: false }
);

const documentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Document name is required'],
      trim: true,
      maxlength: 200,
    },
    originalFilename: {
      type: String,
      required: true,
      trim: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    fileExtension: {
      type: String,
      default: '',
    },
    fileSize: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      enum: DOCUMENT_CATEGORIES,
      default: 'Others',
      index: true,
    },
    subCategory: {
      type: String,
      default: '',
      trim: true,
    },
    aiSuggestedCategory: {
      type: String,
      enum: [...DOCUMENT_CATEGORIES, ''],
      default: '',
    },
    categorySource: {
      type: String,
      enum: ['ai', 'manual', 'default'],
      default: 'default',
    },
    tags: {
      type: [String],
      default: [],
    },
    storage: {
      provider: {
        type: String,
        enum: ['local', 'cloudinary'],
        required: true,
      },
      key: {
        type: String,
        required: true,
      },
      resourceType: {
        type: String,
        default: 'raw',
      },
    },
    processingStatus: {
      type: String,
      enum: ['uploaded', 'processing', 'needs_review', 'completed', 'failed'],
      default: 'uploaded',
      index: true,
    },
    processingStage: {
      type: String,
      default: 'Queued for processing',
    },
    processingError: {
      type: String,
      default: '',
    },
    extractionMethod: {
      type: String,
      enum: ['pdf-parse', 'ocr', 'pdf-parse+ocr', 'gemini-vision', 'none'],
      default: 'none',
    },
    pageCount: {
      type: Number,
      default: 1,
    },
    extractedText: {
      type: String,
      default: '',
    },
    pages: {
      type: [
        {
          pageNumber: { type: Number, required: true },
          text: { type: String, default: '' },
        },
      ],
      default: [],
    },
    extractedFields: {
      type: [extractedFieldSchema],
      default: [],
    },
    importantDates: {
      type: [importantDateSchema],
      default: [],
    },
    amounts: {
      type: [
        {
          label: { type: String, default: '' },
          value: { type: String, default: '' },
          pageNumber: { type: Number, default: 1 },
        },
      ],
      default: [],
    },
    names: {
      type: [
        {
          label: { type: String, default: '' },
          value: { type: String, default: '' },
          pageNumber: { type: Number, default: 1 },
        },
      ],
      default: [],
    },
    requiredDocuments: {
      type: [String],
      default: [],
    },
    conditions: {
      type: [String],
      default: [],
    },
    glossary: {
      type: [
        {
          term: { type: String, default: '' },
          simpleExplanation: { type: String, default: '' },
        },
      ],
      default: [],
    },
    uncertaintyNotes: {
      type: [String],
      default: [],
    },
    summary: {
      short: { type: String, default: '' },
      simple: { type: String, default: '' },
      detailed: { type: String, default: '' },
    },
    translations: {
      simpleEnglish: { type: translationBlockSchema, default: () => ({}) },
      marathi: { type: translationBlockSchema, default: () => ({}) },
      hindi: { type: translationBlockSchema, default: () => ({}) },
    },
    suggestedActions: {
      type: [suggestedActionSchema],
      default: [],
    },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'needs_attention'],
      default: 'pending',
      index: true,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    expiryDate: {
      type: Date,
      default: null,
      index: true,
    },
    userNotes: {
      type: String,
      default: '',
      maxlength: 3000,
    },
    ragIndexed: {
      type: Boolean,
      default: false,
    },
    ragChunkCount: {
      type: Number,
      default: 0,
    },
    ragEmbeddingMode: {
      type: String,
      enum: ['vector', 'lexical', 'none'],
      default: 'none',
    },
    aiAnalyzedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

documentSchema.index({ userId: 1, createdAt: -1 });
documentSchema.index({ userId: 1, category: 1 });
documentSchema.index({ userId: 1, name: 'text', subCategory: 'text' });

const Document = mongoose.model('Document', documentSchema);
Document.CATEGORIES = DOCUMENT_CATEGORIES;

module.exports = Document;
