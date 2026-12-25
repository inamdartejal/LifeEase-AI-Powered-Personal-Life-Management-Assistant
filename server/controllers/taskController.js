const Task = require('../models/Task');
const Document = require('../models/Document');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const { isValidObjectId, safeText } = require('../utils/sanitize');
const { parseDateSafe } = require('../utils/dates');

const listTasks = async (req, res, next) => {
  try {
    const { status = 'all', documentId = '' } = req.query;
    const filter = { userId: req.user._id };

    if (status === 'pending') filter.completed = false;
    else if (status === 'completed') filter.completed = true;

    if (documentId && isValidObjectId(documentId)) {
      filter.documentId = documentId;
    }

    const tasks = await Task.find(filter)
      .populate('documentId', 'name category expiryDate')
      .sort({ completed: 1, dueDate: 1, createdAt: -1 })
      .lean();

    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;

    res.json({
      success: true,
      stats: {
        total,
        completed,
        pending: total - completed,
        completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
      },
      tasks,
    });
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const title = safeText(req.body.title, 250);
    if (!title) {
      return res.status(400).json({ success: false, message: 'Task title is required.' });
    }

    let docId = null;
    let group = safeText(req.body.checklistGroup, 150) || 'General';
    if (req.body.documentId && isValidObjectId(req.body.documentId)) {
      const owned = await Document.findOne({
        _id: req.body.documentId,
        userId: req.user._id,
      }).select('name');
      if (!owned) {
        return res.status(404).json({ success: false, message: 'Linked document not found.' });
      }
      docId = owned._id;
      if (!req.body.checklistGroup) group = owned.name;
    }

    const task = await Task.create({
      userId: req.user._id,
      documentId: docId,
      title,
      description: safeText(req.body.description, 2000),
      checklistGroup: group,
      dueDate: parseDateSafe(req.body.dueDate),
      priority: ['low', 'medium', 'high'].includes(req.body.priority)
        ? req.body.priority
        : 'medium',
      sourceType: ['document', 'general_guidance', 'manual'].includes(req.body.sourceType)
        ? req.body.sourceType
        : 'manual',
    });

    await Activity.create({
      userId: req.user._id,
      type: 'task_created',
      description: `Added action task "${task.title}".`,
      relatedDocumentId: docId,
    });

    res.status(201).json({
      success: true,
      message: 'Task added to checklist.',
      task,
    });
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID.' });
    }

    const task = await Task.findOne({ _id: id, userId: req.user._id });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const { title, description, checklistGroup, dueDate, priority, completed } = req.body;

    if (title !== undefined) {
      const trimmed = safeText(title, 250);
      if (!trimmed) {
        return res.status(400).json({ success: false, message: 'Task title cannot be empty.' });
      }
      task.title = trimmed;
    }
    if (description !== undefined) task.description = safeText(description, 2000);
    if (checklistGroup !== undefined) task.checklistGroup = safeText(checklistGroup, 150) || 'General';
    if (dueDate !== undefined) task.dueDate = dueDate ? parseDateSafe(dueDate) : null;
    if (['low', 'medium', 'high'].includes(priority)) task.priority = priority;

    let justCompleted = false;
    if (typeof completed === 'boolean' && completed !== task.completed) {
      task.completed = completed;
      task.completedAt = completed ? new Date() : null;
      justCompleted = completed;
    }

    await task.save();

    if (justCompleted) {
      await Activity.create({
        userId: req.user._id,
        type: 'task_completed',
        description: `Completed action task "${task.title}".`,
        relatedDocumentId: task.documentId || null,
      });

      if (
        req.user.notificationPreferences?.inAppEnabled !== false &&
        req.user.notificationPreferences?.taskAlerts !== false
      ) {
        await Notification.create({
          userId: req.user._id,
          title: `Task completed: ${task.title}`,
          message: `You marked "${task.title}" as done.`,
          type: 'task',
          severity: 'success',
          relatedDocumentId: task.documentId || null,
          relatedTaskId: task._id,
        });
      }
    }

    res.json({
      success: true,
      message: 'Task updated.',
      task,
    });
  } catch (error) {
    next(error);
  }
};

const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid task ID.' });
    }

    const deleted = await Task.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    res.json({ success: true, message: 'Task deleted.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { listTasks, createTask, updateTask, deleteTask };
