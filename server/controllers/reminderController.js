const Reminder = require('../models/Reminder');
const Document = require('../models/Document');
const Activity = require('../models/Activity');
const { isValidObjectId, safeText } = require('../utils/sanitize');
const {
  parseDateSafe,
  normalizeIntervals,
  computeReminderStatus,
} = require('../utils/dates');
const {
  processDueReminders,
  handleRecurringRollover,
} = require('../services/schedulerService');

const listReminders = async (req, res, next) => {
  try {
    const { status = 'all' } = req.query;
    const reminders = await Reminder.find({ userId: req.user._id })
      .populate('documentId', 'name category expiryDate')
      .sort({ status: 1, reminderDate: 1 })
      .lean();

    // Compute live status dynamically for accuracy
    const now = new Date();
    const enriched = reminders.map((r) => ({
      ...r,
      status: computeReminderStatus(r.reminderDate, r.status === 'completed', now),
    }));

    const filtered =
      status === 'all' ? enriched : enriched.filter((r) => r.status === status);

    const expiredDocuments = await Document.find({
      userId: req.user._id,
      expiryDate: { $lt: now },
    })
      .select('name category expiryDate verificationStatus')
      .sort({ expiryDate: -1 })
      .lean();

    res.json({
      success: true,
      counts: {
        total: enriched.length,
        upcoming: enriched.filter((r) => r.status === 'upcoming').length,
        due: enriched.filter((r) => r.status === 'due').length,
        overdue: enriched.filter((r) => r.status === 'overdue').length,
        completed: enriched.filter((r) => r.status === 'completed').length,
        expiredDocuments: expiredDocuments.length,
      },
      reminders: filtered,
      expiredDocuments,
    });
  } catch (error) {
    next(error);
  }
};

const createReminder = async (req, res, next) => {
  try {
    const title = safeText(req.body.title, 200);
    const reminderDate = parseDateSafe(req.body.reminderDate);

    if (!title) {
      return res.status(400).json({ success: false, message: 'Reminder title is required.' });
    }
    if (!reminderDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid reminder/deadline date.',
      });
    }

    let documentId = null;
    if (req.body.documentId && isValidObjectId(req.body.documentId)) {
      const owned = await Document.findOne({
        _id: req.body.documentId,
        userId: req.user._id,
      }).select('_id');
      if (!owned) {
        return res.status(404).json({ success: false, message: 'Linked document not found.' });
      }
      documentId = owned._id;
    }

    const intervals = normalizeIntervals(
      req.body.intervals || req.user.notificationPreferences?.defaultReminderIntervals || [30, 7, 1]
    );
    const recurring = ['none', 'monthly', 'quarterly', 'yearly'].includes(req.body.recurring)
      ? req.body.recurring
      : 'none';

    const reminder = await Reminder.create({
      userId: req.user._id,
      documentId,
      title,
      description: safeText(req.body.description, 1500),
      reminderDate,
      intervals,
      recurring,
      status: computeReminderStatus(reminderDate, false),
      emailEnabled:
        typeof req.body.emailEnabled === 'boolean'
          ? req.body.emailEnabled
          : req.user.notificationPreferences?.emailEnabled !== false,
      inAppEnabled:
        typeof req.body.inAppEnabled === 'boolean'
          ? req.body.inAppEnabled
          : req.user.notificationPreferences?.inAppEnabled !== false,
      source: 'manual',
      history: [{ action: 'created', note: 'Reminder created manually.' }],
    });

    await Activity.create({
      userId: req.user._id,
      type: 'reminder_created',
      description: `Scheduled reminder "${reminder.title}" for ${reminderDate.toISOString().slice(0, 10)}.`,
      relatedDocumentId: documentId,
    });

    res.status(201).json({
      success: true,
      message: 'Reminder scheduled successfully.',
      reminder,
    });
  } catch (error) {
    next(error);
  }
};

const updateReminder = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid reminder ID.' });
    }

    const reminder = await Reminder.findOne({ _id: id, userId: req.user._id });
    if (!reminder) {
      return res.status(404).json({ success: false, message: 'Reminder not found.' });
    }

    const {
      title,
      description,
      reminderDate,
      intervals,
      recurring,
      emailEnabled,
      inAppEnabled,
      completed,
    } = req.body;

    if (title !== undefined) {
      const trimmed = safeText(title, 200);
      if (!trimmed) {
        return res.status(400).json({ success: false, message: 'Title cannot be empty.' });
      }
      reminder.title = trimmed;
    }
    if (description !== undefined) reminder.description = safeText(description, 1500);
    if (Array.isArray(intervals)) reminder.intervals = normalizeIntervals(intervals);
    if (['none', 'monthly', 'quarterly', 'yearly'].includes(recurring)) {
      reminder.recurring = recurring;
    }
    if (typeof emailEnabled === 'boolean') reminder.emailEnabled = emailEnabled;
    if (typeof inAppEnabled === 'boolean') reminder.inAppEnabled = inAppEnabled;

    if (reminderDate !== undefined) {
      const parsed = parseDateSafe(reminderDate);
      if (!parsed) {
        return res.status(400).json({ success: false, message: 'Invalid reminder date.' });
      }
      reminder.reminderDate = parsed;
      reminder.sentIntervals = []; // Reset intervals on reschedule
      reminder.status = computeReminderStatus(parsed, reminder.status === 'completed');
      reminder.history.push({
        action: 'rescheduled',
        note: `Rescheduled to ${parsed.toISOString().slice(0, 10)}.`,
      });
    }

    let rolledOver = null;
    if (typeof completed === 'boolean') {
      if (completed && reminder.status !== 'completed') {
        reminder.status = 'completed';
        reminder.completedAt = new Date();
        reminder.history.push({ action: 'completed', note: 'Marked completed by user.' });
        rolledOver = await handleRecurringRollover(reminder);

        await Activity.create({
          userId: req.user._id,
          type: 'reminder_completed',
          description: `Completed reminder "${reminder.title}".`,
          relatedDocumentId: reminder.documentId || null,
        });
      } else if (!completed && reminder.status === 'completed') {
        reminder.completedAt = null;
        reminder.status = computeReminderStatus(reminder.reminderDate, false);
        reminder.history.push({ action: 'reopened', note: 'Reopened by user.' });
      }
    }

    await reminder.save();

    res.json({
      success: true,
      message: rolledOver
        ? 'Reminder completed and next recurring reminder scheduled.'
        : 'Reminder updated.',
      reminder,
      nextRecurringReminder: rolledOver,
    });
  } catch (error) {
    next(error);
  }
};

const deleteReminder = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid reminder ID.' });
    }

    const deleted = await Reminder.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Reminder not found.' });
    }

    res.json({ success: true, message: 'Reminder deleted.' });
  } catch (error) {
    next(error);
  }
};

/**
 * Trigger an immediate reminder check (useful for testing cron/notifications).
 */
const runReminderCheckNow = async (req, res, next) => {
  try {
    const result = await processDueReminders();
    res.json({
      success: true,
      message: `Checked ${result.checked} reminder(s), triggered ${result.triggered} notification(s).`,
      result,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listReminders,
  createReminder,
  updateReminder,
  deleteReminder,
  runReminderCheckNow,
};
