const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sessionId: {
      type: String,
      default: 'default',
      index: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    language: {
      type: String,
      enum: ['english', 'marathi', 'hindi'],
      default: 'english',
    },
    documentScopeIds: {
      type: [mongoose.Schema.Types.ObjectId],
      ref: 'Document',
      default: [],
    },
    sources: {
      type: [
        {
          documentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Document' },
          documentName: { type: String, default: '' },
          pageNumber: { type: Number, default: 1 },
          excerpt: { type: String, default: '' },
          score: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    retrievalMode: {
      type: String,
      enum: ['atlas_vector', 'cosine_vector', 'lexical', 'metadata', 'none'],
      default: 'none',
    },
    notFoundInDocuments: {
      type: Boolean,
      default: false,
    },
    hasGeneralGuidance: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

chatMessageSchema.index({ userId: 1, sessionId: 1, createdAt: 1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
