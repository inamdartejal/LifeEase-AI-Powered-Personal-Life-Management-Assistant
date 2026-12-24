const Document = require('../models/Document');
const ChatMessage = require('../models/ChatMessage');
const Activity = require('../models/Activity');
const { retrieveRelevantChunks } = require('../services/ragService');
const { answerWithRagContext } = require('../services/geminiService');
const { isValidObjectId, safeText } = require('../utils/sanitize');

const getHistory = async (req, res, next) => {
  try {
    const sessionId = safeText(req.query.sessionId, 60) || 'default';
    const messages = await ChatMessage.find({
      userId: req.user._id,
      sessionId,
    })
      .sort({ createdAt: 1 })
      .limit(100)
      .lean();

    res.json({
      success: true,
      sessionId,
      messages,
    });
  } catch (error) {
    next(error);
  }
};

const clearHistory = async (req, res, next) => {
  try {
    const sessionId = safeText(req.query.sessionId, 60) || 'default';
    await ChatMessage.deleteMany({ userId: req.user._id, sessionId });
    res.json({
      success: true,
      message: 'Conversation cleared.',
    });
  } catch (error) {
    next(error);
  }
};

const askAssistant = async (req, res, next) => {
  try {
    const question = safeText(req.body.question, 1500);
    if (!question || question.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a question about your documents.',
      });
    }

    const sessionId = safeText(req.body.sessionId, 60) || 'default';
    const language = ['english', 'marathi', 'hindi'].includes(req.body.language)
      ? req.body.language
      : req.user.preferredLanguage || 'english';
    const style = ['simple', 'short', 'detailed'].includes(req.body.style)
      ? req.body.style
      : req.user.explanationStyle || 'simple';

    const documentScopeIds = Array.isArray(req.body.documentIds)
      ? req.body.documentIds.filter((id) => isValidObjectId(id))
      : [];

    // Verify ownership of any requested scoped document IDs
    const docFilter = { userId: req.user._id };
    if (documentScopeIds.length > 0) {
      docFilter._id = { $in: documentScopeIds };
    }
    const ownedDocs = await Document.find(docFilter)
      .select('name category verificationStatus expiryDate summary.short')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    const verifiedScopeIds = ownedDocs.map((d) => d._id);

    // Save user message
    const userMessage = await ChatMessage.create({
      userId: req.user._id,
      sessionId,
      role: 'user',
      content: question,
      language,
      documentScopeIds: documentScopeIds.length > 0 ? verifiedScopeIds : [],
    });

    // Retrieve relevant chunks strictly scoped to this authenticated user
    const retrieval = await retrieveRelevantChunks({
      userId: req.user._id,
      query: question,
      documentScopeIds: documentScopeIds.length > 0 ? verifiedScopeIds : [],
      topK: 8,
    });

    const recentHistory = await ChatMessage.find({
      userId: req.user._id,
      sessionId,
      _id: { $ne: userMessage._id },
    })
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();
    recentHistory.reverse();

    const documentSummaries = ownedDocs.map((d) => ({
      name: d.name,
      category: d.category,
      verificationStatus: d.verificationStatus,
      expiryDate: d.expiryDate,
      shortSummary: d.summary?.short || '',
    }));

    const aiResponse = await answerWithRagContext({
      question,
      retrievedChunks: retrieval.chunks,
      documentSummaries,
      history: recentHistory,
      language,
      style,
    });

    // Build clean source citations from citedSourceIndices (or top matching chunks)
    const citedIndices = Array.isArray(aiResponse?.citedSourceIndices)
      ? aiResponse.citedSourceIndices
          .map((n) => Number(n) - 1)
          .filter((i) => Number.isInteger(i) && i >= 0 && i < retrieval.chunks.length)
      : [];

    const selectedChunks =
      citedIndices.length > 0
        ? [...new Set(citedIndices)].map((i) => retrieval.chunks[i])
        : aiResponse?.notFoundInDocuments
          ? []
          : retrieval.chunks.slice(0, 3);

    const sources = selectedChunks.map((c) => ({
      documentId: c.documentId,
      documentName: c.documentName,
      pageNumber: c.pageNumber || 1,
      excerpt: String(c.content || '').slice(0, 220),
      score: c.score || 0,
    }));

    const assistantMessage = await ChatMessage.create({
      userId: req.user._id,
      sessionId,
      role: 'assistant',
      content: String(aiResponse?.answer || 'I could not generate an answer right now.').trim(),
      language,
      documentScopeIds: documentScopeIds.length > 0 ? verifiedScopeIds : [],
      sources,
      retrievalMode: retrieval.mode,
      notFoundInDocuments: Boolean(aiResponse?.notFoundInDocuments),
      hasGeneralGuidance: Boolean(aiResponse?.hasGeneralGuidance),
    });

    await Activity.create({
      userId: req.user._id,
      type: 'assistant_question',
      description: `Asked AI Assistant: "${question.slice(0, 80)}${question.length > 80 ? '…' : ''}"`,
    });

    res.status(201).json({
      success: true,
      userMessage,
      assistantMessage,
      retrievalMode: retrieval.mode,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getHistory, clearHistory, askAssistant };
