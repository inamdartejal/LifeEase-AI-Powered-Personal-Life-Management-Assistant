const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Activity = require('../models/Activity');
const { normalizeIntervals } = require('../utils/dates');

const getProfile = async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeObject(),
  });
};

const updateProfile = async (req, res, next) => {
  try {
    const {
      name,
      preferredLanguage,
      explanationStyle,
      accessibility,
      notificationPreferences,
    } = req.body;

    const updates = {};

    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (!trimmed || trimmed.length > 100) {
        return res.status(400).json({
          success: false,
          message: 'Name must be between 1 and 100 characters.',
        });
      }
      updates.name = trimmed;
    }

    if (['english', 'marathi', 'hindi'].includes(preferredLanguage)) {
      updates.preferredLanguage = preferredLanguage;
    }

    if (['simple', 'short', 'detailed'].includes(explanationStyle)) {
      updates.explanationStyle = explanationStyle;
    }

    if (accessibility && typeof accessibility === 'object') {
      const nextAcc = { ...(req.user.accessibility?.toObject?.() || req.user.accessibility) };
      if (['light', 'dark'].includes(accessibility.theme)) {
        nextAcc.theme = accessibility.theme;
      }
      if (['normal', 'large', 'xlarge'].includes(accessibility.fontSize)) {
        nextAcc.fontSize = accessibility.fontSize;
      }
      if (typeof accessibility.highContrast === 'boolean') {
        nextAcc.highContrast = accessibility.highContrast;
      }
      if (typeof accessibility.reducedMotion === 'boolean') {
        nextAcc.reducedMotion = accessibility.reducedMotion;
      }
      if (typeof accessibility.voiceAutoRead === 'boolean') {
        nextAcc.voiceAutoRead = accessibility.voiceAutoRead;
      }
      updates.accessibility = nextAcc;
    }

    if (notificationPreferences && typeof notificationPreferences === 'object') {
      const nextNotif = {
        ...(req.user.notificationPreferences?.toObject?.() || req.user.notificationPreferences),
      };
      if (typeof notificationPreferences.emailEnabled === 'boolean') {
        nextNotif.emailEnabled = notificationPreferences.emailEnabled;
      }
      if (typeof notificationPreferences.inAppEnabled === 'boolean') {
        nextNotif.inAppEnabled = notificationPreferences.inAppEnabled;
      }
      if (typeof notificationPreferences.uploadAlerts === 'boolean') {
        nextNotif.uploadAlerts = notificationPreferences.uploadAlerts;
      }
      if (typeof notificationPreferences.expiryAlerts === 'boolean') {
        nextNotif.expiryAlerts = notificationPreferences.expiryAlerts;
      }
      if (typeof notificationPreferences.taskAlerts === 'boolean') {
        nextNotif.taskAlerts = notificationPreferences.taskAlerts;
      }
      if (Array.isArray(notificationPreferences.defaultReminderIntervals)) {
        nextNotif.defaultReminderIntervals = normalizeIntervals(
          notificationPreferences.defaultReminderIntervals
        );
      }
      updates.notificationPreferences = nextNotif;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    await Activity.create({
      userId: req.user._id,
      type: 'profile_updated',
      description: 'Updated profile, language, or accessibility preferences.',
    });

    res.json({
      success: true,
      message: 'Preferences updated successfully.',
      user: updatedUser.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current and new passwords are required.',
      });
    }
    if (String(newPassword).length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long.',
      });
    }

    const user = await User.findById(req.user._id).select('+passwordHash');
    const ok = await bcrypt.compare(String(currentPassword), user.passwordHash);
    if (!ok) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.passwordHash = await bcrypt.hash(String(newPassword), 12);
    await user.save();

    res.json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, changePassword };
