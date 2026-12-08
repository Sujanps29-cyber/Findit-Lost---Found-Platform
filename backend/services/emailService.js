const nodemailer = require('nodemailer');

let transporter = null;

const isEmailConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = () => {
  if (!isEmailConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
};

/**
 * Send transactional email via Nodemailer if SMTP is configured.
 * In development without SMTP, safely logs a redacted notice without failing.
 */
const sendEmail = async ({ to, subject, text, html }) => {
  const mailer = getTransporter();
  if (!mailer) {
    if (process.env.NODE_ENV !== 'test') {
      console.info(`[EmailService:DevFallback] To=${to} | Subject="${subject}"`);
    }
    return { delivered: false, mode: 'dev-fallback' };
  }

  try {
    const info = await mailer.sendMail({
      from: process.env.EMAIL_FROM || 'FindIt Support <no-reply@findit.local>',
      to,
      subject,
      text,
      html,
    });
    return { delivered: true, messageId: info.messageId };
  } catch (err) {
    console.error('Email delivery failed:', err.message);
    return { delivered: false, error: err.message };
  }
};

module.exports = {
  sendEmail,
  isEmailConfigured,
};
