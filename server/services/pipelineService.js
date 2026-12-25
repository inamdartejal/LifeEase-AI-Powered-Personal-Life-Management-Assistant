const Document = require('../models/Document');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const env = require('../config/env');
const { readFileBuffer } = require('./storageService');
const { extractDocumentText } = require('./extractionService');
const {
  analyzeDocumentWithGemini,
  analyzeDocumentFileWithGemini,
  simplifyAndTranslateWithGemini,
} = require('./geminiService');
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

const stripScannerWatermarks = (text = '') =>
  String(text || '')
    .replace(/\[Page \d+\]/gi, '')
    .replace(/scanned\s+(?:with|by)\s+(?:camscanner|tapscanner|adobe scan|microsoft lens|google drive|genius scan|vflat|ok\s*en)/gi, '')
    .replace(/created\s+with\s+[^\n]{0,40}/gi, '')
    .replace(/[^a-zA-Z0-9\u0900-\u097F]+/g, ' ')
    .trim();

/**
 * Full document processing pipeline:
 * Read Private Storage -> Route images & mobile scans straight to visual reading,
 * digital PDFs through text parsing (with automatic visual fallback) -> Search Index -> Upload Alert
 */
const processDocumentPipeline = async ({ documentId, user, isReanalysis = false }) => {
  const doc = await Document.findOne({ _id: documentId, userId: user._id });
  if (!doc) return null;

  try {
    doc.processingStatus = 'processing';
    doc.processingStage = 'Reading your document';
    doc.processingError = '';
    await doc.save();

    const buffer = await readFileBuffer(doc.storage);
    const mime = String(doc.mimeType || '').toLowerCase();
    const isImage = mime.startsWith('image/');
    let extraction = {
      pageCount: 1,
      pages: [],
      fullText: '',
      rawCharCount: 0,
      extractionMethod: 'none',
      warning: '',
    };

    // For images when Gemini is configured, skip slow/noisy Tesseract OCR and read
    // directly with Gemini Vision so rotated, shadowed, or multilingual phone scans work accurately!
    let extractErrorMsg = '';
    if (!isImage || !env.isGeminiConfigured) {
      try {
        extraction = await extractDocumentText({
          buffer,
          mimeType: doc.mimeType,
        });
      } catch (extractErr) {
        extractErrorMsg = extractErr.message || 'Text extraction failed';
        console.warn('[Pipeline] Text extraction error (falling back to visual reading):', extractErrorMsg);
      }
    }

    doc.extractionMethod = extraction.extractionMethod;
    doc.pageCount = extraction.pageCount || 1;
    doc.pages = extraction.pages || [];
    doc.extractedText = extraction.fullText || '';

    const cleanMeaningfulText = stripScannerWatermarks(extraction.fullText);
    const charsPerPage = cleanMeaningfulText.length / Math.max(doc.pageCount, 1);
    const hasUsableDigitalPdfText =
      !isImage && cleanMeaningfulText.length >= 60 && charsPerPage >= 45;

    // Notify only on initial upload (not when user clicks Refresh Summary)
    if (
      !isReanalysis &&
      user.notificationPreferences?.inAppEnabled !== false &&
      user.notificationPreferences?.uploadAlerts !== false
    ) {
      await Notification.create({
        userId: user._id,
        title: `Document uploaded: ${doc.name}`,
        message: `"${doc.name}" has been added to your vault.`,
        type: 'document',
        severity: 'success',
        relatedDocumentId: doc._id,
      });
    }

    if (env.isGeminiConfigured) {
      doc.processingStage = 'Reading and understanding your document';
      await doc.save();

      try {
        let aiRaw = null;
        if (hasUsableDigitalPdfText) {
          aiRaw = await analyzeDocumentWithGemini({
            fullText: extraction.fullText,
            documentName: doc.name,
            preferredLanguage: user.preferredLanguage,
            explanationStyle: user.explanationStyle,
          });
        } else {
          // Mobile camera photo, HEIC/WebP scan, CamScanner/Adobe Scan PDF, or low-text PDF:
          // read the file directly using Gemini Vision!
          aiRaw = await analyzeDocumentFileWithGemini({
            buffer,
            mimeType: doc.mimeType,
            documentName: doc.name,
            preferredLanguage: user.preferredLanguage,
            explanationStyle: user.explanationStyle,
          });

          const transcribed = String(aiRaw?.transcribedText || '').trim();
          if (transcribed) {
            doc.extractedText = `[Page 1]\n${transcribed}`;
            doc.pages = [{ pageNumber: 1, text: transcribed }];
          }
          doc.extractionMethod = 'gemini-vision';
        }

        const normalized = normalizeAiResult(aiRaw, doc.category, doc.categorySource);
        Object.assign(doc, normalized);
        if (doc.summary?.short || doc.summary?.simple) {
          doc.uncertaintyNotes = (doc.uncertaintyNotes || []).filter(
            (n) => !/little selectable text|scanned or image-based|watermark/i.test(n)
          );
        }
        doc.aiAnalyzedAt = new Date();
        doc.processingStatus = 'needs_review';
        doc.verificationStatus = 'pending';
        doc.processingStage = 'Summary ready — please review details';

        // Auto-populate preferred non-English translation slot so Marathi/Hindi users
        // immediately see translated summaries on upload without needing an extra click.
        if (
          user.preferredLanguage === 'marathi' ||
          user.preferredLanguage === 'hindi'
        ) {
          try {
            const tr = await simplifyAndTranslateWithGemini({
              fullText: doc.extractedText,
              summaryText: doc.summary?.detailed || doc.summary?.simple || doc.summary?.short || '',
              targetLanguage: user.preferredLanguage,
              style: user.explanationStyle || 'simple',
            });
            const slot = user.preferredLanguage === 'marathi' ? 'marathi' : 'hindi';
            doc.translations[slot] = {
              summary: String(tr?.summary || '').trim().slice(0, 4000),
              explanation: String(tr?.explanation || '').trim().slice(0, 8000),
              keyPoints: Array.isArray(tr?.keyPoints)
                ? tr.keyPoints.map((p) => String(p).trim().slice(0, 500)).filter(Boolean).slice(0, 10)
                : [],
              generatedAt: new Date(),
            };
          } catch (trErr) {
            console.warn('[Pipeline] Auto-translation skipped:', trErr.message);
          }
        }
      } catch (aiErr) {
        console.error('[Pipeline] Gemini analysis error:', aiErr.message);
        doc.processingError = `We could not finish summarizing right now: ${aiErr.message}`;
        doc.uncertaintyNotes = [
          'You can tap "Refresh Summary" anytime to try again.',
        ];
        doc.processingStatus = 'needs_review';
        doc.processingStage = 'Ready — tap Refresh Summary to retry';
      }
    } else {
      if (extractErrorMsg) {
        doc.processingError = `Could not extract text automatically: ${extractErrorMsg}`;
      }
      doc.uncertaintyNotes = [
        'AI summary service is not configured yet on the server.',
      ];
      doc.processingStatus = 'needs_review';
      doc.processingStage = 'Uploaded — summary unavailable until configured';
    }

    doc.processingStage = 'Saving searchable details';
    await doc.save();

    const ragStatus = await indexDocumentChunks(doc);
    doc.ragIndexed = ragStatus.ragIndexed;
    doc.ragChunkCount = ragStatus.ragChunkCount;
    doc.ragEmbeddingMode = ragStatus.ragEmbeddingMode;
    doc.processingStage = doc.aiAnalyzedAt
      ? 'Ready to review'
      : 'Saved to your vault';
    await doc.save();

    await Activity.create({
      userId: user._id,
      type: 'document_analyzed',
      description: doc.aiAnalyzedAt
        ? `Generated summary for "${doc.name}" (${doc.category}).`
        : `Uploaded "${doc.name}".`,
      relatedDocumentId: doc._id,
    });

    return doc;
  } catch (error) {
    console.error('[Pipeline] Fatal processing error:', error);
    doc.processingStatus = 'failed';
    doc.processingStage = 'Could not finish reading this file';
    doc.processingError = error.message;
    await doc.save();

    return doc;
  }
};

module.exports = {
  processDocumentPipeline,
  normalizeAiResult,
};
