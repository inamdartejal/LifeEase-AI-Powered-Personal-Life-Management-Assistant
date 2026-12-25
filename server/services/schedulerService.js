const cron = require('node-cron');
const Reminder = require('../models/Reminder');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const env = require('../config/env');
const { daysUntil, computeReminderStatus, addRecurrence } = require('../utils/dates');
const { sendReminderEmail } = require('./emailService');

let scheduledTask = null;

/**
 * Evaluate all incomplete reminders and fire due milestone notifications ONCE
 * per interval (strictly deduplicated using Reminder.sentIntervals).
 */
const processDueReminders = async (now = new Date()) => {
  const reminders = await Reminder.find({
    status: { $ne: 'completed' },
  });

  let triggeredCount = 0;

  for (const reminder of reminders) {
    const remaining = daysUntil(reminder.reminderDate, now);
    if (remaining === null) continue;

    // Keep live status synchronized
    const nextStatus = computeReminderStatus(reminder.reminderDate, false, now);
    if (reminder.status !== nextStatus) {
      reminder.status = nextStatus;
    }

    const alreadySentKeys = new Set((reminder.sentIntervals || []).map((s) => s.key));
    const intervals = Array.isArray(reminder.intervals) ? [...reminder.intervals].sort((a, b) => a - b) : [30, 7, 1];

    // Determine which milestone key applies today (choose the closest reached milestone)
    let matchedKey = null;
    let severity = 'info';
    let message = '';

    if (remaining < 0) {
      matchedKey = 'overdue';
      severity = 'urgent';
      message = `"${reminder.title}" is overdue by ${Math.abs(remaining)} day${Math.abs(remaining) === 1 ? '' : 's'}.`;
    } else if (remaining === 0) {
      matchedKey = '0d';
      severity = 'urgent';
      message = `"${reminder.title}" is due today.`;
    } else {
      const hitInterval = intervals.find((d) => remaining <= d && !alreadySentKeys.has(`${d}d`));
      if (hitInterval !== undefined) {
        matchedKey = `${hitInterval}d`;
        severity = remaining <= 7 ? 'warning' : 'info';
        message = `"${reminder.title}" is due in ${remaining} day${remaining === 1 ? '' : 's'} (scheduled ${hitInterval}-day reminder).`;
      }
    }

    if (matchedKey && !alreadySentKeys.has(matchedKey)) {
      const user = await User.findById(reminder.userId);
      if (!user) continue;

      let emailStatus = 'skipped';
      const wantsEmail =
        reminder.emailEnabled && user.notificationPreferences?.emailEnabled !== false;
      const wantsInApp =
        reminder.inAppEnabled &&
        user.notificationPreferences?.inAppEnabled !== false &&
        user.notificationPreferences?.expiryAlerts !== false;

      if (wantsInApp) {
        await Notification.create({
          userId: user._id,
          title: remaining < 0 ? `Overdue: ${reminder.title}` : `Reminder: ${reminder.title}`,
          message,
          type: reminder.documentId ? 'expiry' : 'reminder',
          severity,
          relatedDocumentId: reminder.documentId || null,
          relatedReminderId: reminder._id,
        });
      }

      if (wantsEmail) {
        const result = await sendReminderEmail({
          to: user.email,
          name: user.name,
          title: reminder.title,
          message,
          dueDate: reminder.reminderDate,
        });
        emailStatus = result.status;
      }

      reminder.sentIntervals.push({
        key: matchedKey,
        sentAt: now,
        emailStatus,
      });
      reminder.lastTriggeredAt = now;
      reminder.history.push({
        action: 'notification_sent',
        note: `Triggered ${matchedKey} alert (email: ${emailStatus}).`,
        timestamp: now,
      });

      await Activity.create({
        userId: user._id,
        type: 'reminder_sent',
        description: `Sent reminder alert for "${reminder.title}" (${matchedKey}).`,
        relatedDocumentId: reminder.documentId || null,
      });

      triggeredCount += 1;
    }

    // Save if status changed or notification sent
    if (reminder.isModified()) {
      await reminder.save();
    }
  }

  return { checked: reminders.length, triggered: triggeredCount };
};

const handleRecurringRollover = async (reminder) => {
  if (!reminder.recurring || reminder.recurring === 'none') return null;
  const nextDate = addRecurrence(reminder.reminderDate, reminder.recurring);
  if (!nextDate) return null;

  return Reminder.create({
    userId: reminder.userId,
    documentId: reminder.documentId || null,
    title: reminder.title,
    description: reminder.description,
    reminderDate: nextDate,
    intervals: reminder.intervals,
    recurring: reminder.recurring,
    status: computeReminderStatus(nextDate, false),
    emailEnabled: reminder.emailEnabled,
    inAppEnabled: reminder.inAppEnabled,
    source: reminder.source,
    history: [
      {
        action: 'created_recurring',
        note: `Automatically scheduled from recurring (${reminder.recurring}) reminder.`,
      },
    ],
  });
};

const startReminderScheduler = () => {
  if (!env.enableScheduler) {
    console.log('[Scheduler] Disabled via ENABLE_SCHEDULER=false');
    return;
  }
  if (!cron.validate(env.reminderCronSchedule)) {
    console.warn(`[Scheduler] Invalid cron expression "${env.reminderCronSchedule}", falling back to hourly.`);
  }
  const scheduleExpr = cron.validate(env.reminderCronSchedule)
    ? env.reminderCronSchedule
    : '0 * * * *';

  scheduledTask = cron.schedule(scheduleExpr, async () => {
    try {
      const result = await processDueReminders();
      if (result.triggered > 0) {
        console.log(`[Scheduler] Processed ${result.checked} reminders, triggered ${result.triggered}.`);
      }
    } catch (error) {
      console.error('[Scheduler] Reminder job failed:', error.message);
    }
  });

  console.log(`[Scheduler] Started reminder cron (${scheduleExpr})`);
};

const stopReminderScheduler = () => {
  if (scheduledTask) {
    scheduledTask.stop();
    scheduledTask = null;
  }
};

module.exports = {
  processDueReminders,
  handleRecurringRollover,
  startReminderScheduler,
  stopReminderScheduler,
};
