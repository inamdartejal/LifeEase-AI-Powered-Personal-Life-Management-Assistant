const Document = require('../models/Document');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const env = require('../config/env');
const { readFileBuffer } = require('./storageService');
const { extractDocumentText } = require('./extractionService');
const { analyzeDocumentWithGemini } = require('./geminiService');
const { indexDocumentChunks } = require('./ragService');
const { parseDateSafe } = require('../utils/dates');

const sanitizeCategory = (candidate, fallback = 'Others') =>
  Document.CATEGORIES.includes(candidate) ? candidate : fallback;

const normalizeAiResult = (aiData, currentCategory, categorySource) => {
  const aiCategory = sanitizeCategory(aiData?.category, 'Others');
  const nextCategory = categorySource === 'manual' ? currentCategory : aiCategory;

  const extractedFields = Array.isArray(aiData?.extractedFields)
    ? aiData.extractedFields
        .filter((f) => f && f.label && f.value !== undefined && String(f.value).trim() !== '')
        .slice(0, 40)
        .map((f) => ({
          key: String(f.key || f.label).toLowerCase().replace(/[^a-z0-9_]+/g, '_').slice(0, 60),
          label: String(f.label).trim().slice(0, 120),
          value: String(f.value).trim().slice(0, 500),
          confidence: ['high', 'medium', 'low'].includes(f.confidence) ? f.confidence : 'medium',
          pageNumber: Number(f.pageNumber) > 0 ? Number(f.pageNumber) : 1,
          isUncertain: Boolean(f.isUncertain || f.confidence === 'low'),
          verified: false,
        }))
    : [];

  const validDateTypes = new Set(['expiry', 'deadline', 'due', 'start', 'issued', 'other']);
  const importantDates = Array.isArray(aiData?.importantDates)
    ? aiData.importantDates
        .filter((d) => d && (d.label || d.dateText || d.date))
        .slice(0, 20)
        .map((d) => {
          const parsed = parseDateSafe(d.date) || parseDateSafe(d.dateText);
          return {
            label: String(d.label || 'Important Date').trim().slice(0, 120),
            date: parsed,
            dateText: String(d.dateText || d.date || '').trim().slice(0, 100),
            type: validDateTypes.has(d.type) ? d.type : 'other',
            pageNumber: Number(d.pageNumber) > 0 ? Number(d.pageNumber) : 1,
            isUncertain: Boolean(d.isUncertain || !parsed),
            verified: false,
            reminderCreated: false,
            reminderId: null,
          };
        })
    : [];

  const expiryCandidate = importantDates.find((d) =>
    ['expiry', 'deadline', 'due'].includes(d.type) && d.date
  );

  const amounts = Array.isArray(aiData?.amounts)
    ? aiData.amounts
        .filter((a) => a && a.value)
        .slice(0, 20)
        .map((a) => ({
          label: String(a.label || 'Amount').trim().slice(0, 100),
          value: String(a.value).trim().slice(0, 80),
          pageNumber: Number(a.pageNumber) > 0 ? Number(a.pageNumber) : 1,
        }))
    : [];

  const names = Array.isArray(aiData?.names)
    ? aiData.names
        .filter((n) => n && n.value)
        .slice(0, 20)
        .map((n) => ({
          label: String(n.label || 'Name').trim().slice(0, 100),
          value: String(n.value).trim().slice(0, 150),
          pageNumber: Number(n.pageNumber) > 0 ? Number(n.pageNumber) : 1,
        }))
    : [];

  const suggestedActions = Array.isArray(aiData?.suggestedActions)
    ? aiData.suggestedActions
        .filter((s) => s && s.title)
        .slice(0, 15)
        .map((s) => ({
          title: String(s.title).trim().slice(0, 200),
          description: String(s.description || '').trim().slice(0, 600),
          dueDate: parseDateSafe(s.dueDate),
          sourceType: s.sourceType === 'general_guidance' ? 'general_guidance' : 'document',
          pageNumber: Number(s.pageNumber) > 0 ? Number(s.pageNumber) : null,
          addedToChecklist: false,
          taskId: null,
        }))
    : [];

  return {
    category: nextCategory,
    aiSuggestedCategory: aiCategory,
    categorySource: categorySource === 'manual' ? 'manual' : 'ai',
    subCategory: String(aiData?.subCategory || '').trim().slice(0, 120),
    tags: Array.isArray(aiData?.tags)
      ? aiData.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 6)
      : [],
    extractedFields,
    importantDates,
    expiryDate: expiryCandidate ? expiryCandidate.date : null,
    amounts,
    names,
    requiredDocuments: Array.isArray(aiData?.requiredDocuments)
      ? aiData.requiredDocuments.map((x) => String(x).trim()).filter(Boolean).slice(0, 20)
      : [],
    conditions: Array.isArray(aiData?.conditions)
      ? aiData.conditions.map((x) => String(x).trim()).filter(Boolean).slice(0, 20)
      : [],
    glossary: Array.isArray(aiData?.glossary)
      ? aiData.glossary
          .filter((g) => g && g.term && g.simpleExplanation)
          .slice(0, 20)
          .map((g) => ({
            term: String(g.term).trim().slice(0, 100),
            simpleExplanation: String(g.simpleExplanation).trim().slice(0, 400),
          }))
      : [],
    uncertaintyNotes: Array.isArray(aiData?.uncertaintyNotes)
      ? aiData.uncertaintyNotes.map((x) => String(x).trim()).filter(Boolean).slice(0, 15)
      : [],
    summary: {
      short: String(aiData?.summary?.short || '').trim(),
      simple: String(aiData?.summary?.simple || '').trim(),
      detailed: String(aiData?.summary?.detailed || '').trim(),
    },
    suggestedActions,
  };
};

/**
 * Full document processing pipeline:
 * Read Private Storage -> Extract Text (PDF / OCR) -> Gemini Analysis -> RAG Index -> Activity & Notification
 */
const processDocumentPipeline = async ({ documentId, user }) => {
  const doc = await Document.findOne({ _id: documentId, userId: user._id });
  if (!doc) return null;

  try {
    doc.processingStatus = 'processing';
    doc.processingStage = 'Extracting text from document';
    doc.processingError = '';
    await doc.save();

    const buffer = await readFileBuffer(doc.storage);
    const extraction = await extractDocumentText({
      buffer,
      mimeType: doc.mimeType,
    });

    doc.extractionMethod = extraction.extractionMethod;
    doc.pageCount = extraction.pageCount;
    doc.pages = extraction.pages;
    doc.extractedText = extraction.fullText;

    const uncertaintyNotes = [];
    if (extraction.warning) uncertaintyNotes.push(extraction.warning);

    if (!extraction.fullText || extraction.fullText.trim().length < 15) {
      doc.uncertaintyNotes = uncertaintyNotes.length
        ? uncertaintyNotes
        : ['Little or no text could be extracted. You can still preview this file and add details manually.'];
      doc.processingStatus = 'needs_review';
      doc.processingStage = 'Text extraction limited — review required';
      doc.verificationStatus = 'needs_attention';
      await doc.save();

      await Notification.create({
        userId: user._id,
        title: `Manual review needed: ${doc.name}`,
        message: doc.uncertaintyNotes[0],
        type: 'document',
        severity: 'warning',
        relatedDocumentId: doc._id,
      });

      return doc;
    }

    if (env.isGeminiConfigured) {
      doc.processingStage = 'Analyzing with Google Gemini AI';
      await doc.save();

      try {
        const aiRaw = await analyzeDocumentWithGemini({
          fullText: extraction.fullText,
          documentName: doc.name,
          preferredLanguage: user.preferredLanguage,
          explanationStyle: user.explanationStyle,
        });

        const normalized = normalizeAiResult(aiRaw, doc.category, doc.categorySource);
        Object.assign(doc, normalized);
        if (extraction.warning) {
          doc.uncertaintyNotes = [extraction.warning, ...(doc.uncertaintyNotes || [])];
        }
        doc.aiAnalyzedAt = new Date();
        doc.processingStatus = 'needs_review'; // Require user verification before reminders
        doc.verificationStatus = 'pending';
        doc.processingStage = 'AI analysis complete — please verify extracted details';
      } catch (aiErr) {
        console.error('[Pipeline] Gemini analysis error:', aiErr.message);
        doc.processingError = `AI analysis could not finish: ${aiErr.message}`;
        doc.uncertaintyNotes = [
          ...uncertaintyNotes,
          'Text was extracted and saved, but AI analysis failed. You can retry AI analysis anytime.',
        ];
        doc.processingStatus = 'needs_review';
        doc.processingStage = 'Text extracted — AI analysis pending retry';
      }
    } else {
      doc.uncertaintyNotes = [
        ...uncertaintyNotes,
        'GEMINI_API_KEY is not configured on the server. Text was extracted and indexed for search; add your Gemini API key to enable AI classification, summaries, and translation.',
      ];
      doc.processingStatus = 'needs_review';
      doc.processingStage = 'Text extracted — configure Gemini API key for AI analysis';
    }

    doc.processingStage = 'Indexing document for AI Assistant search';
    await doc.save();

    const ragStatus = await indexDocumentChunks(doc);
    doc.ragIndexed = ragStatus.ragIndexed;
    doc.ragChunkCount = ragStatus.ragChunkCount;
    doc.ragEmbeddingMode = ragStatus.ragEmbeddingMode;
    doc.processingStage = env.isGeminiConfigured && doc.aiAnalyzedAt
      ? 'Ready for verification'
      : 'Text extracted (configure Gemini for full AI analysis)';
    await doc.save();

    await Activity.create({
      userId: user._id,
      type: 'document_analyzed',
      description: doc.aiAnalyzedAt
        ? `Analyzed "${doc.name}" (${doc.category}, ${doc.extractedFields.length} fields, ${doc.importantDates.length} dates).`
        : `Extracted text from "${doc.name}" (${doc.extractionMethod}, ${doc.pageCount} page${doc.pageCount === 1 ? '' : 's'}).`,
      relatedDocumentId: doc._id,
    });

    await Notification.create({
      userId: user._id,
      title: doc.aiAnalyzedAt ? `Analysis ready: ${doc.name}` : `Uploaded: ${doc.name}`,
      message: doc.aiAnalyzedAt
        ? 'Please verify the extracted details and dates before creating automatic reminders.'
        : 'Text extracted successfully. Configure GEMINI_API_KEY for AI summaries, classification, and translation.',
      type: 'document',
      severity: doc.aiAnalyzedAt ? 'success' : 'info',
      relatedDocumentId: doc._id,
    });

    return doc;
  } catch (error) {
    console.error('[Pipeline] Fatal processing error:', error);
    doc.processingStatus = 'failed';
    doc.processingStage = 'Processing failed';
    doc.processingError = error.message;
    await doc.save();

    await Notification.create({
      userId: user._id,
      title: `Processing failed: ${doc.name}`,
      message: error.message || 'An error occurred while processing this document.',
      type: 'document',
      severity: 'urgent',
      relatedDocumentId: doc._id,
    }).catch(() => {});

    return doc;
  }
};

module.exports = {
  processDocumentPipeline,
  normalizeAiResult,
};
