const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const { isValidObjectId } = require('../utils/sanitize');

const listNotifications = async (req, res, next) => {
  try {
    const { filter = 'all' } = req.query;
    const query = { userId: req.user._id };

    if (filter === 'unread') query.read = false;
    else if (['expiry', 'reminder', 'task', 'document', 'system'].includes(filter)) {
      query.type = filter;
    }

    const [notifications, unreadCount] = await Promise.all([
      Notification.find(query)
        .populate('relatedDocumentId', 'name category')
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      Notification.countDocuments({ userId: req.user._id, read: false }),
    ]);

    res.json({
      success: true,
      unreadCount,
      notifications,
    });
  } catch (error) {
    next(error);
  }
};

const markRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid notification ID.' });
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { $set: { read: true, readAt: new Date() } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    res.json({ success: true, notification });
  } catch (error) {
    next(error);
  }
};

const markAllRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, read: false },
      { $set: { read: true, readAt: new Date() } }
    );
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
};

const deleteNotification = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid notification ID.' });
    }

    const deleted = await Notification.findOneAndDelete({
      _id: id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Notification not found.' });
    }

    res.json({ success: true, message: 'Notification deleted.' });
  } catch (error) {
    next(error);
  }
};

const listActivities = async (req, res, next) => {
  try {
    const activities = await Activity.find({ userId: req.user._id })
      .sort({ timestamp: -1 })
      .limit(40)
      .lean();

    res.json({ success: true, activities });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  listNotifications,
  markRead,
  markAllRead,
  deleteNotification,
  listActivities,
};
