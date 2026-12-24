const nodemailer = require('nodemailer');
const env = require('../config/env');

let transporter = null;

const getTransporter = () => {
  if (!env.isSmtpConfigured) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
};

/**
 * Send email via SMTP when configured; otherwise skip gracefully without throwing.
 */
const sendEmail = async ({ to, subject, text, html }) => {
  const client = getTransporter();
  if (!client) {
    return { status: 'skipped', reason: 'SMTP is not configured in environment variables.' };
  }

  try {
    const info = await client.sendMail({
      from: env.smtp.from,
      to,
      subject,
      text,
      html,
    });
    return { status: 'sent', messageId: info.messageId };
  } catch (error) {
    console.error('[Email] Failed to send email:', error.message);
    return { status: 'failed', reason: error.message };
  }
};

const sendPasswordResetEmail = async ({ to, name, resetUrl }) => {
  const subject = 'Reset your LifeEase password';
  const text = `Hello ${name},\n\nYou requested a password reset for your LifeEase account.\nOpen the link below within 15 minutes to set a new password:\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.5; max-width: 560px;">
      <h2 style="color: #0f766e;">LifeEase Password Reset</h2>
      <p>Hello ${name},</p>
      <p>You requested a password reset for your LifeEase account. Click the button below within <strong>15 minutes</strong> to choose a new password:</p>
      <p style="margin: 24px 0;">
        <a href="${resetUrl}" style="background: #0f766e; color: #ffffff; padding: 12px 20px; border-radius: 8px; text-decoration: none; font-weight: 600;">Reset Password</a>
      </p>
      <p style="font-size: 13px; color: #475569;">If the button doesn't work, copy this link: ${resetUrl}</p>
      <p style="font-size: 13px; color: #64748b;">If you did not request this change, you can safely ignore this email.</p>
    </div>
  `;
  return sendEmail({ to, subject, text, html });
};

const sendReminderEmail = async ({ to, name, title, message, dueDate }) => {
  const formattedDate = dueDate ? new Date(dueDate).toLocaleDateString('en-IN') : '';
  const subject = `LifeEase Reminder: ${title}`;
  const text = `Hello ${name},\n\n${message}\n${formattedDate ? `Target date: ${formattedDate}\n` : ''}\nOpen LifeEase to review details and mark it complete.`;
  const html = `
    <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.5; max-width: 560px;">
      <h2 style="color: #0f766e;">LifeEase Deadline Reminder</h2>
      <p>Hello ${name},</p>
      <div style="background: #f0fdfa; border-left: 4px solid #0f766e; padding: 12px 16px; border-radius: 6px; margin: 16px 0;">
        <strong>${title}</strong>
        <p style="margin: 6px 0 0;">${message}</p>
        ${formattedDate ? `<p style="margin: 6px 0 0; font-size: 13px; color: #334155;">Target date: <strong>${formattedDate}</strong></p>` : ''}
      </div>
      <p style="font-size: 13px; color: #64748b;">You can manage reminder intervals or email alerts anytime in Profile &amp; Settings.</p>
    </div>
  `;
  return sendEmail({ to, subject, text, html });
};

module.exports = {
  sendEmail,
  sendPasswordResetEmail,
  sendReminderEmail,
};
