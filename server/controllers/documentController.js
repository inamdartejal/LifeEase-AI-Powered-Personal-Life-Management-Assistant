const path = require('path');
const fs = require('fs');
const Document = require('../models/Document');
const DocumentChunk = require('../models/DocumentChunk');
const Task = require('../models/Task');
const Reminder = require('../models/Reminder');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const {
  saveFile,
  streamFileToResponse,
  deleteFile,
} = require('../services/storageService');
const { processDocumentPipeline } = require('../services/pipelineService');
const {
  simplifyAndTranslateWithGemini,
  explainPassageWithGemini,
} = require('../services/geminiService');
const { indexDocumentChunks } = require('../services/ragService');
const {
  isValidObjectId,
  escapeRegex,
  sanitizeFilename,
  safeText,
} = require('../utils/sanitize');
const {
  parseDateSafe,
  normalizeIntervals,
  computeReminderStatus,
} = require('../utils/dates');

const uploadDocument = async (req, res, next) => {
  const tempPath = req.file?.path;
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please attach a PDF, JPG, or PNG document to upload.',
      });
    }

    const originalFilename = sanitizeFilename(req.file.originalname);
    const baseName = path.basename(originalFilename, path.extname(originalFilename)).replace(/[_-]+/g, ' ');
    const requestedName = safeText(req.body.name, 200) || baseName || 'Untitled Document';
    const requestedCategory = Document.CATEGORIES.includes(req.body.category)
      ? req.body.category
      : 'Others';
    const categorySource = Document.CATEGORIES.includes(req.body.category) ? 'manual' : 'default';

    const storage = await saveFile({
      tempPath,
      userId: req.user._id,
      originalFilename,
      mimeType: req.file.mimetype,
    });

    const doc = await Document.create({
      userId: req.user._id,
      name: requestedName,
      originalFilename,
      mimeType: req.file.mimetype,
      fileExtension: path.extname(originalFilename).toLowerCase(),
      fileSize: req.file.size,
      category: requestedCategory,
      categorySource,
      storage,
      processingStatus: 'processing',
      processingStage: 'Uploaded securely — starting analysis',
      userNotes: safeText(req.body.notes, 3000),
    });

    await Activity.create({
      userId: req.user._id,
      type: 'document_uploaded',
      description: `Uploaded "${doc.name}" (${doc.category}).`,
      relatedDocumentId: doc._id,
    });

    // Process synchronously if requested (?sync=true) or asynchronously so upload feels instant
    if (req.query.sync === 'true' || req.body.sync === 'true') {
      const processed = await processDocumentPipeline({
        documentId: doc._id,
        user: req.user,
      });
      return res.status(201).json({
        success: true,
        message: 'Document uploaded and processed.',
        document: processed,
      });
    }

    setImmediate(() => {
      processDocumentPipeline({
        documentId: doc._id,
        user: req.user,
      }).catch((err) => {
        console.error('[Upload] Async pipeline error:', err.message);
      });
    });

    res.status(201).json({
      success: true,
      message: 'Document uploaded securely. Processing has started.',
      document: doc,
    });
  } catch (error) {
    if (tempPath) {
      fs.promises.unlink(tempPath).catch(() => {});
    }
    next(error);
  }
};

const listDocuments = async (req, res, next) => {
  try {
    const {
      search = '',
      category = '',
      fileType = '',
      status = '',
      verification = '',
      sort = 'newest',
      limit = '100',
    } = req.query;

    const filter = { userId: req.user._id };

    if (category && Document.CATEGORIES.includes(category)) {
      filter.category = category;
    }

    if (fileType === 'pdf') {
      filter.mimeType = 'application/pdf';
    } else if (fileType === 'image') {
      filter.mimeType = {
        $in: ['image/jpeg', 'image/jpg', 'image/pjpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'],
      };
    }

    if (['uploaded', 'processing', 'needs_review', 'completed', 'failed'].includes(status)) {
      filter.processingStatus = status;
    }

    if (['pending', 'verified', 'needs_attention'].includes(verification)) {
      filter.verificationStatus = verification;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(escapeRegex(String(search).trim()), 'i');
      filter.$or = [
        { name: regex },
        { originalFilename: regex },
        { category: regex },
        { subCategory: regex },
        { tags: regex },
      ];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'oldest') sortObj = { createdAt: 1 };
    else if (sort === 'name') sortObj = { name: 1 };
    else if (sort === 'expiry') sortObj = { expiryDate: 1, createdAt: -1 };

    const maxDocs = Math.min(Math.max(Number.parseInt(limit, 10) || 100, 1), 200);

    const documents = await Document.find(filter)
      .select('-pages -extractedText')
      .sort(sortObj)
      .limit(maxDocs)
      .lean();

    res.json({
      success: true,
      count: documents.length,
      documents,
    });
  } catch (error) {
    next(error);
  }
};

const getDocumentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID.' });
    }

    const doc = await Document.findOne({ _id: id, userId: req.user._id });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    res.json({
      success: true,
      document: doc,
    });
  } catch (error) {
    next(error);
  }
};

const getDocumentFile = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID.' });
    }

    const doc = await Document.findOne({ _id: id, userId: req.user._id });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    await streamFileToResponse({
      storage: doc.storage,
      res,
      mimeType: doc.mimeType,
      filename: doc.originalFilename,
      download: req.query.download === 'true',
    });
  } catch (error) {
    next(error);
  }
};

const updateDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID.' });
    }

    const doc = await Document.findOne({ _id: id, userId: req.user._id });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    const {
      name,
      category,
      subCategory,
      tags,
      userNotes,
      expiryDate,
      extractedFields,
      importantDates,
    } = req.body;

    if (name !== undefined) {
      const trimmed = safeText(name, 200);
      if (!trimmed) {
        return res.status(400).json({ success: false, message: 'Document name cannot be empty.' });
      }
      doc.name = trimmed;
    }

    if (category !== undefined && Document.CATEGORIES.includes(category)) {
      doc.category = category;
      doc.categorySource = 'manual';
    }

    if (subCategory !== undefined) {
      doc.subCategory = safeText(subCategory, 120);
    }

    if (Array.isArray(tags)) {
      doc.tags = tags.map((t) => safeText(t, 40).toLowerCase()).filter(Boolean).slice(0, 10);
    }

    if (userNotes !== undefined) {
      doc.userNotes = safeText(userNotes, 3000);
    }

    if (expiryDate !== undefined) {
      doc.expiryDate = expiryDate ? parseDateSafe(expiryDate) : null;
    }

    if (Array.isArray(extractedFields)) {
      doc.extractedFields = extractedFields
        .filter((f) => f && f.label)
        .map((f) => ({
          key: safeText(f.key || f.label, 60).toLowerCase().replace(/[^a-z0-9_]+/g, '_'),
          label: safeText(f.label, 120),
          value: safeText(f.value, 500),
          confidence: ['high', 'medium', 'low'].includes(f.confidence) ? f.confidence : 'high',
          pageNumber: Number(f.pageNumber) > 0 ? Number(f.pageNumber) : 1,
          isUncertain: Boolean(f.isUncertain),
          verified: Boolean(f.verified),
        }));
    }

    if (Array.isArray(importantDates)) {
      doc.importantDates = importantDates
        .filter((d) => d && d.label)
        .map((d) => {
          const parsed = parseDateSafe(d.date) || parseDateSafe(d.dateText);
          return {
            _id: d._id && isValidObjectId(d._id) ? d._id : undefined,
            label: safeText(d.label, 120),
            date: parsed,
            dateText: safeText(d.dateText || (parsed ? parsed.toISOString().slice(0, 10) : ''), 100),
            type: ['expiry', 'deadline', 'due', 'start', 'issued', 'other'].includes(d.type)
              ? d.type
              : 'other',
            pageNumber: Number(d.pageNumber) > 0 ? Number(d.pageNumber) : 1,
            isUncertain: Boolean(d.isUncertain),
            verified: Boolean(d.verified),
            reminderCreated: Boolean(d.reminderCreated),
            reminderId: d.reminderId && isValidObjectId(d.reminderId) ? d.reminderId : null,
          };
        });
    }

    await doc.save();
    await indexDocumentChunks(doc).catch(() => {});

    await Activity.create({
      userId: req.user._id,
      type: 'document_updated',
      description: `Updated details for "${doc.name}".`,
      relatedDocumentId: doc._id,
    });

    res.json({
      success: true,
      message: 'Document updated successfully.',
      document: doc,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Confirm/verify extracted fields and important dates.
 * Optionally generates reminders ONLY for explicitly verified dates.
 */
const verifyDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID.' });
    }

    const doc = await Document.findOne({ _id: id, userId: req.user._id });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    const {
      extractedFields,
      importantDates,
      category,
      expiryDate,
      createRemindersForVerifiedDates = false,
      reminderIntervals,
    } = req.body;

    if (category && Document.CATEGORIES.includes(category)) {
      doc.category = category;
      doc.categorySource = 'manual';
    }

    if (Array.isArray(extractedFields)) {
      doc.extractedFields = extractedFields
        .filter((f) => f && f.label)
        .map((f) => ({
          key: safeText(f.key || f.label, 60).toLowerCase().replace(/[^a-z0-9_]+/g, '_'),
          label: safeText(f.label, 120),
          value: safeText(f.value, 500),
          confidence: 'high',
          pageNumber: Number(f.pageNumber) > 0 ? Number(f.pageNumber) : 1,
          isUncertain: false,
          verified: true,
        }));
    } else {
      doc.extractedFields.forEach((f) => {
        f.verified = true;
        f.isUncertain = false;
      });
    }

    if (Array.isArray(importantDates)) {
      doc.importantDates = importantDates
        .filter((d) => d && d.label)
        .map((d) => {
          const parsed = parseDateSafe(d.date) || parseDateSafe(d.dateText);
          return {
            _id: d._id && isValidObjectId(d._id) ? d._id : undefined,
            label: safeText(d.label, 120),
            date: parsed,
            dateText: safeText(d.dateText || (parsed ? parsed.toISOString().slice(0, 10) : ''), 100),
            type: ['expiry', 'deadline', 'due', 'start', 'issued', 'other'].includes(d.type)
              ? d.type
              : 'other',
            pageNumber: Number(d.pageNumber) > 0 ? Number(d.pageNumber) : 1,
            isUncertain: !parsed,
            verified: Boolean(parsed),
            reminderCreated: Boolean(d.reminderCreated),
            reminderId: d.reminderId && isValidObjectId(d.reminderId) ? d.reminderId : null,
          };
        });
    } else {
      doc.importantDates.forEach((d) => {
        if (d.date) {
          d.verified = true;
          d.isUncertain = false;
        }
      });
    }

    if (expiryDate !== undefined) {
      doc.expiryDate = expiryDate ? parseDateSafe(expiryDate) : null;
    } else {
      const candidate = doc.importantDates.find(
        (d) => d.verified && d.date && ['expiry', 'deadline', 'due'].includes(d.type)
      );
      if (candidate) doc.expiryDate = candidate.date;
    }

    const createdReminders = [];
    if (createRemindersForVerifiedDates) {
      const intervals = normalizeIntervals(
        reminderIntervals || req.user.notificationPreferences?.defaultReminderIntervals || [30, 7, 1]
      );

      for (const dateEntry of doc.importantDates) {
        if (
          dateEntry.verified &&
          dateEntry.date &&
          !dateEntry.reminderCreated &&
          ['expiry', 'deadline', 'due'].includes(dateEntry.type)
        ) {
          const reminder = await Reminder.create({
            userId: req.user._id,
            documentId: doc._id,
            title: `${doc.name} — ${dateEntry.label}`,
            description: `Created from verified ${doc.category.toLowerCase()} document "${doc.name}" (page ${dateEntry.pageNumber || 1}).`,
            reminderDate: dateEntry.date,
            intervals,
            status: computeReminderStatus(dateEntry.date, false),
            emailEnabled: req.user.notificationPreferences?.emailEnabled !== false,
            inAppEnabled: req.user.notificationPreferences?.inAppEnabled !== false,
            source: 'verified_document',
            history: [
              {
                action: 'created_from_verified_document',
                note: `Confirmed by user from "${doc.name}".`,
              },
            ],
          });
          dateEntry.reminderCreated = true;
          dateEntry.reminderId = reminder._id;
          createdReminders.push(reminder);
        }
      }
    }

    doc.verificationStatus = 'verified';
    doc.verifiedAt = new Date();
    doc.processingStatus = 'completed';
    doc.processingStage = 'Verified and saved';
    await doc.save();

    const ragStatus = await indexDocumentChunks(doc);
    doc.ragIndexed = ragStatus.ragIndexed;
    doc.ragChunkCount = ragStatus.ragChunkCount;
    doc.ragEmbeddingMode = ragStatus.ragEmbeddingMode;
    await doc.save();

    await Activity.create({
      userId: req.user._id,
      type: 'document_verified',
      description: `Verified "${doc.name}"${createdReminders.length ? ` and created ${createdReminders.length} reminder(s)` : ''}.`,
      relatedDocumentId: doc._id,
    });

    res.json({
      success: true,
      message: createdReminders.length
        ? `Document verified and ${createdReminders.length} reminder(s) scheduled.`
        : 'Document verified and saved.',
      document: doc,
      createdReminders,
    });
  } catch (error) {
    next(error);
  }
};

const reanalyzeDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID.' });
    }

    const existing = await Document.findOne({ _id: id, userId: req.user._id });
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    const processed = await processDocumentPipeline({
      documentId: existing._id,
      user: req.user,
      isReanalysis: true,
    });

    res.json({
      success: true,
      message: processed.aiAnalyzedAt
        ? 'Summary refreshed! Please review the details below.'
        : processed.processingStage,
      document: processed,
    });
  } catch (error) {
    next(error);
  }
};

const translateDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID.' });
    }

    const doc = await Document.findOne({ _id: id, userId: req.user._id });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    const targetLanguage = ['english', 'marathi', 'hindi'].includes(req.body.language)
      ? req.body.language
      : req.user.preferredLanguage || 'english';
    const style = ['simple', 'short', 'detailed'].includes(req.body.style)
      ? req.body.style
      : req.user.explanationStyle || 'simple';

    const factLines = [];
    if (doc.name) factLines.push(`Document Title: ${doc.name}`);
    if (doc.category) factLines.push(`Category: ${doc.category}${doc.subCategory ? ` (${doc.subCategory})` : ''}`);
    if (Array.isArray(doc.extractedFields) && doc.extractedFields.length > 0) {
      factLines.push(
        ...doc.extractedFields.map((f) => `${f.label}: ${f.value}${f.verified ? ' [verified]' : ''}`)
      );
    }
    if (Array.isArray(doc.importantDates) && doc.importantDates.length > 0) {
      factLines.push(
        ...doc.importantDates.map(
          (d) =>
            `${d.label}: ${d.dateText || (d.date ? new Date(d.date).toISOString().slice(0, 10) : '')} (${d.type})`
        )
      );
    }
    if (Array.isArray(doc.amounts) && doc.amounts.length > 0) {
      factLines.push(...doc.amounts.map((a) => `${a.label}: ${a.value}`));
    }
    if (Array.isArray(doc.conditions) && doc.conditions.length > 0) {
      factLines.push('Important Conditions:\n- ' + doc.conditions.join('\n- '));
    }
    if (Array.isArray(doc.requiredDocuments) && doc.requiredDocuments.length > 0) {
      factLines.push('Required Documents:\n- ' + doc.requiredDocuments.join('\n- '));
    }
    const structuredFacts = factLines.join('\n');

    if (
      !doc.extractedText &&
      !doc.summary?.detailed &&
      !doc.summary?.simple &&
      !doc.summary?.short &&
      !doc.extractedFields?.length
    ) {
      return res.status(400).json({
        success: false,
        message: 'No text is available yet for this document. Click Refresh Summary first.',
      });
    }

    const result = await simplifyAndTranslateWithGemini({
      fullText: doc.extractedText,
      summaryText: doc.summary?.detailed || doc.summary?.simple || doc.summary?.short || '',
      structuredFacts,
      targetLanguage,
      style,
    });

    const slot = targetLanguage === 'marathi' ? 'marathi' : targetLanguage === 'hindi' ? 'hindi' : 'simpleEnglish';
    doc.translations[slot] = {
      summary: safeText(result.summary, 4000),
      explanation: safeText(result.explanation, 8000),
      keyPoints: Array.isArray(result.keyPoints)
        ? result.keyPoints.map((p) => safeText(p, 500)).filter(Boolean).slice(0, 10)
        : [],
      generatedAt: new Date(),
    };
    await doc.save();

    await Activity.create({
      userId: req.user._id,
      type: 'translation_generated',
      description: `Generated ${targetLanguage} (${style}) explanation for "${doc.name}".`,
      relatedDocumentId: doc._id,
    });

    res.json({
      success: true,
      language: targetLanguage,
      style,
      translation: doc.translations[slot],
      document: doc,
    });
  } catch (error) {
    next(error);
  }
};

const explainPassage = async (req, res, next) => {
  try {
    const passage = safeText(req.body.passage, 6000);
    if (!passage || passage.length < 5) {
      return res.status(400).json({
        success: false,
        message: 'Please paste a paragraph or sentence to simplify.',
      });
    }

    const language = ['english', 'marathi', 'hindi'].includes(req.body.language)
      ? req.body.language
      : req.user.preferredLanguage || 'english';
    const style = ['simple', 'short', 'detailed'].includes(req.body.style)
      ? req.body.style
      : req.user.explanationStyle || 'simple';

    const explanation = await explainPassageWithGemini({
      passage,
      targetLanguage: language,
      style,
    });

    res.json({
      success: true,
      language,
      style,
      result: explanation,
    });
  } catch (error) {
    next(error);
  }
};

const generateChecklistFromDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID.' });
    }

    const doc = await Document.findOne({ _id: id, userId: req.user._id });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    const selectedIndices = Array.isArray(req.body.indices) ? req.body.indices : null;
    const items = [];

    doc.suggestedActions.forEach((action, idx) => {
      if (action.addedToChecklist) return;
      if (selectedIndices && !selectedIndices.includes(idx)) return;
      items.push({ action, idx });
    });

    // Also include requiredDocuments items if user requested and no tasks exist yet
    if (req.body.includeRequiredDocuments && Array.isArray(doc.requiredDocuments)) {
      for (const reqDoc of doc.requiredDocuments) {
        const exists = await Task.exists({
          userId: req.user._id,
          documentId: doc._id,
          title: `Prepare ${reqDoc}`,
        });
        if (!exists) {
          await Task.create({
            userId: req.user._id,
            documentId: doc._id,
            title: `Prepare ${reqDoc}`,
            description: `Required supporting document mentioned in "${doc.name}".`,
            checklistGroup: doc.name,
            dueDate: doc.expiryDate || null,
            priority: 'medium',
            sourceType: 'document',
          });
        }
      }
    }

    const createdTasks = [];
    for (const { action } of items) {
      const task = await Task.create({
        userId: req.user._id,
        documentId: doc._id,
        title: action.title,
        description: action.description,
        checklistGroup: doc.name,
        dueDate: action.dueDate || doc.expiryDate || null,
        priority: action.sourceType === 'document' ? 'high' : 'medium',
        sourceType: action.sourceType || 'document',
        pageNumber: action.pageNumber || null,
      });
      action.addedToChecklist = true;
      action.taskId = task._id;
      createdTasks.push(task);
    }

    await doc.save();

    if (createdTasks.length > 0) {
      await Activity.create({
        userId: req.user._id,
        type: 'task_created',
        description: `Added ${createdTasks.length} checklist action(s) from "${doc.name}".`,
        relatedDocumentId: doc._id,
      });
    }

    res.status(201).json({
      success: true,
      message: createdTasks.length
        ? `Added ${createdTasks.length} item(s) to your Action Checklists.`
        : 'All suggested actions are already in your checklist.',
      tasks: createdTasks,
      document: doc,
    });
  } catch (error) {
    next(error);
  }
};

const deleteDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid document ID.' });
    }

    const doc = await Document.findOne({ _id: id, userId: req.user._id });
    if (!doc) {
      return res.status(404).json({ success: false, message: 'Document not found.' });
    }

    await deleteFile(doc.storage);
    await DocumentChunk.deleteMany({ userId: req.user._id, documentId: doc._id });
    await Reminder.deleteMany({ userId: req.user._id, documentId: doc._id });
    await Task.deleteMany({ userId: req.user._id, documentId: doc._id });
    await Notification.deleteMany({ userId: req.user._id, relatedDocumentId: doc._id });
    await Document.deleteOne({ _id: doc._id, userId: req.user._id });

    await Activity.create({
      userId: req.user._id,
      type: 'document_deleted',
      description: `Deleted document "${doc.name}" and its linked reminders/tasks.`,
    });

    res.json({
      success: true,
      message: 'Document and linked data deleted securely.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadDocument,
  listDocuments,
  getDocumentById,
  getDocumentFile,
  updateDocument,
  verifyDocument,
  reanalyzeDocument,
  translateDocument,
  explainPassage,
  generateChecklistFromDocument,
  deleteDocument,
};
