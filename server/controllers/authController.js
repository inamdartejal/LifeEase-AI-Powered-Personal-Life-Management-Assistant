const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { signToken } = require('../middleware/auth');
const { sendPasswordResetEmail } = require('../services/emailService');
const env = require('../config/env');

const VALID_LANGUAGES = ['english', 'marathi', 'hindi'];
const VALID_STYLES = ['simple', 'short', 'detailed'];

const register = async (req, res, next) => {
  try {
    const { name, email, password, preferredLanguage, explanationStyle } = req.body;

    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Name is required.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ success: false, message: 'A valid email is required.' });
    }
    if (!password || String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    const lang = VALID_LANGUAGES.includes(preferredLanguage) ? preferredLanguage : 'english';
    const style = VALID_STYLES.includes(explanationStyle) ? explanationStyle : 'simple';

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      preferredLanguage: lang,
      explanationStyle: style,
    });

    await Notification.create({
      userId: user._id,
      title: 'Welcome to LifeEase',
      message:
        'Upload your first PDF, JPG, or PNG document to get simple explanations, translations, deadlines, and action checklists.',
      type: 'system',
      severity: 'success',
    });

    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const matches = await bcrypt.compare(String(password), user.passwordHash);
    if (!matches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = signToken(user._id);
    res.json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res) => {
  res.json({
    success: true,
    user: req.user.toSafeObject(),
  });
};

const logout = async (req, res) => {
  // Stateless JWT logout; client clears token.
  res.json({ success: true, message: 'Logged out successfully.' });
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    // Always respond neutrally to avoid account enumeration.
    const neutralMessage =
      'If an account exists for that email, a password reset link has been generated.';

    if (!user) {
      return res.json({ success: true, message: neutralMessage });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordTokenHash = tokenHash;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();

    const resetUrl = `${env.clientUrl.replace(/\/$/, '')}/reset-password/${rawToken}`;
    const emailResult = await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });

    const payload = {
      success: true,
      message: neutralMessage,
      emailStatus: emailResult.status,
    };

    // In local development without SMTP configured, return preview URL so the flow is testable.
    if (env.nodeEnv !== 'production' && emailResult.status !== 'sent') {
      payload.devResetUrl = resetUrl;
      payload.message =
        'SMTP is not configured locally. Use the generated reset link below (valid for 15 minutes).';
    }

    res.json(payload);
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({
        success: false,
        message: 'Reset token and new password are required.',
      });
    }
    if (String(password).length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 8 characters long.',
      });
    }

    const tokenHash = crypto.createHash('sha256').update(String(token)).digest('hex');
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+resetPasswordTokenHash +resetPasswordExpires +passwordHash');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'This password reset link is invalid or has expired.',
      });
    }

    user.passwordHash = await bcrypt.hash(String(password), 12);
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({
      success: true,
      message: 'Password updated successfully. You can now log in.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  logout,
  forgotPassword,
  resetPassword,
};
