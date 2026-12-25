const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    preferredLanguage: {
      type: String,
      enum: ['english', 'marathi', 'hindi'],
      default: 'english',
    },
    explanationStyle: {
      type: String,
      enum: ['simple', 'short', 'detailed'],
      default: 'simple',
    },
    accessibility: {
      theme: {
        type: String,
        enum: ['light', 'dark'],
        default: 'light',
      },
      fontSize: {
        type: String,
        enum: ['normal', 'large', 'xlarge'],
        default: 'normal',
      },
      highContrast: {
        type: Boolean,
        default: false,
      },
      reducedMotion: {
        type: Boolean,
        default: false,
      },
      voiceAutoRead: {
        type: Boolean,
        default: false,
      },
    },
    notificationPreferences: {
      emailEnabled: {
        type: Boolean,
        default: true,
      },
      inAppEnabled: {
        type: Boolean,
        default: true,
      },
      defaultReminderIntervals: {
        type: [Number],
        default: [30, 7, 1],
      },
      uploadAlerts: {
        type: Boolean,
        default: true,
      },
      expiryAlerts: {
        type: Boolean,
        default: true,
      },
      taskAlerts: {
        type: Boolean,
        default: true,
      },
    },
    resetPasswordTokenHash: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    preferredLanguage: this.preferredLanguage,
    explanationStyle: this.explanationStyle,
    accessibility: this.accessibility,
    notificationPreferences: this.notificationPreferences,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

module.exports = mongoose.model('User', userSchema);
