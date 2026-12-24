const Document = require('../models/Document');
const Task = require('../models/Task');
const Reminder = require('../models/Reminder');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const env = require('../config/env');
const { computeReminderStatus, daysUntil } = require('../utils/dates');

const getDashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    const [
      allDocs,
      allTasks,
      allReminders,
      recentNotifications,
      recentActivities,
      unreadNotificationCount,
    ] = await Promise.all([
      Document.find({ userId })
        .select('name category subCategory processingStatus verificationStatus expiryDate summary.short aiAnalyzedAt createdAt mimeType')
        .sort({ createdAt: -1 })
        .lean(),
      Task.find({ userId }).sort({ dueDate: 1, createdAt: -1 }).lean(),
      Reminder.find({ userId })
        .populate('documentId', 'name category')
        .sort({ reminderDate: 1 })
        .lean(),
      Notification.find({ userId }).sort({ createdAt: -1 }).limit(6).lean(),
      Activity.find({ userId }).sort({ timestamp: -1 }).limit(10).lean(),
      Notification.countDocuments({ userId, read: false }),
    ]);

    const categoryMap = {};
    for (const cat of Document.CATEGORIES) {
      categoryMap[cat] = 0;
    }
    for (const doc of allDocs) {
      categoryMap[doc.category] = (categoryMap[doc.category] || 0) + 1;
    }
    const categoryBreakdown = Object.entries(categoryMap)
      .map(([category, count]) => ({ category, count }))
      .filter((item) => item.count > 0);

    const expiredDocuments = allDocs.filter(
      (d) => d.expiryDate && daysUntil(d.expiryDate, now) < 0
    );
    const pendingVerificationDocs = allDocs.filter(
      (d) => d.verificationStatus === 'pending' && d.aiAnalyzedAt
    );

    const enrichedReminders = allReminders.map((r) => ({
      ...r,
      status: computeReminderStatus(r.reminderDate, r.status === 'completed', now),
      daysRemaining: daysUntil(r.reminderDate, now),
    }));

    const upcomingDeadlines = enrichedReminders
      .filter((r) => r.status !== 'completed')
      .slice(0, 6);

    const overdueCount = enrichedReminders.filter((r) => r.status === 'overdue').length;
    const pendingTasks = allTasks.filter((t) => !t.completed);
    const completedTasks = allTasks.filter((t) => t.completed);

    // Build real, data-backed suggestions from the user's current state
    const suggestions = [];
    if (allDocs.length === 0) {
      suggestions.push({
        title: 'Upload your first document',
        description: 'Start with a scholarship notice, insurance policy, bill, or certificate to unlock AI summaries and reminders.',
        actionPath: '/app/documents',
        actionLabel: 'Go to My Documents',
      });
    }
    if (pendingVerificationDocs.length > 0) {
      suggestions.push({
        title: `Verify ${pendingVerificationDocs.length} AI-analyzed document${pendingVerificationDocs.length === 1 ? '' : 's'}`,
        description: 'Review extracted details and confirm dates to create reliable reminders.',
        actionPath: `/app/documents/${pendingVerificationDocs[0]._id}`,
        actionLabel: 'Review Now',
      });
    }
    if (expiredDocuments.length > 0) {
      suggestions.push({
        title: `${expiredDocuments.length} document${expiredDocuments.length === 1 ? '' : 's'} past expiry date`,
        description: `Check "${expiredDocuments[0].name}" and renew or archive it.`,
        actionPath: `/app/documents/${expiredDocuments[0]._id}`,
        actionLabel: 'Inspect Document',
      });
    }
    if (pendingTasks.length > 0) {
      suggestions.push({
        title: `${pendingTasks.length} pending action item${pendingTasks.length === 1 ? '' : 's'}`,
        description: `Next up: "${pendingTasks[0].title}".`,
        actionPath: '/app/checklists',
        actionLabel: 'Open Checklists',
      });
    }
    if (overdueCount > 0) {
      suggestions.push({
        title: `${overdueCount} overdue reminder${overdueCount === 1 ? '' : 's'}`,
        description: 'Update, reschedule, or mark completed to stay on track.',
        actionPath: '/app/reminders',
        actionLabel: 'View Reminders',
      });
    }

    res.json({
      success: true,
      stats: {
        totalDocuments: allDocs.length,
        analyzedDocuments: allDocs.filter((d) => Boolean(d.aiAnalyzedAt)).length,
        verifiedDocuments: allDocs.filter((d) => d.verificationStatus === 'verified').length,
        pendingVerificationCount: pendingVerificationDocs.length,
        expiredDocumentsCount: expiredDocuments.length,
        pendingTasksCount: pendingTasks.length,
        completedTasksCount: completedTasks.length,
        upcomingRemindersCount: enrichedReminders.filter((r) => r.status === 'upcoming' || r.status === 'due').length,
        overdueRemindersCount: overdueCount,
        unreadNotificationCount,
      },
      categoryBreakdown,
      recentDocuments: allDocs.slice(0, 5),
      recentAnalyses: allDocs.filter((d) => Boolean(d.aiAnalyzedAt)).slice(0, 4),
      upcomingDeadlines,
      expiredDocuments: expiredDocuments.slice(0, 5),
      recentNotifications,
      recentActivities,
      suggestions,
      capabilities: {
        geminiConfigured: env.isGeminiConfigured,
        cloudinaryConfigured: env.isCloudinaryConfigured,
        smtpConfigured: env.isSmtpConfigured,
        atlasVectorSearch: env.enableAtlasVectorSearch,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardSummary };
