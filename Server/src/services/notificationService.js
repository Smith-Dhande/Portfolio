import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let cachedTransporter = null;

function getTransporter() {
  const { smtpUser, smtpPass, smtpHost, smtpPort, smtpSecure } = env.notifications;
  if (!smtpUser || !smtpPass) return null;

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpSecure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
  }
  return cachedTransporter;
}

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export async function sendEmailNotification({ name, email, subject, message }) {
  const transporter = getTransporter();
  if (!transporter) return { sent: false, reason: 'SMTP not configured' };

  await transporter.sendMail({
    from: `"Portfolio CRM" <${env.notifications.smtpUser}>`,
    to: env.notifications.notifyEmail,
    replyTo: email,
    subject: `[Portfolio Inquiry] ${subject}`,
    text: `New Portfolio Inquiry\n\nFrom: ${name} <${email}>\nSubject: ${subject}\n\nMessage:\n${message}`,
    html: `
      <div style="font-family: Inter, system-ui, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e5e5e5; border-radius: 12px;">
        <p style="font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: #2563FF; margin: 0 0 8px;">New Portfolio Inquiry</p>
        <h2 style="margin: 0 0 16px; font-size: 20px; color: #111;">${escapeHtml(subject)}</h2>
        <p style="margin: 0 0 6px; font-size: 14px; color: #333;"><strong>From:</strong> ${escapeHtml(name)} (${escapeHtml(email)})</p>
        <div style="margin-top: 16px; padding: 16px; background: #f7f7f5; border-radius: 8px; font-size: 14px; line-height: 1.6; color: #222; white-space: pre-wrap;">${escapeHtml(message)}</div>
        <p style="margin-top: 16px; font-size: 12px; color: #666;">Saved automatically to Mails &amp; Leads in your CRM. Hit Reply to respond directly.</p>
      </div>
    `,
  });

  return { sent: true };
}

export async function dispatchInquiryNotifications(payload) {
  try {
    const result = await sendEmailNotification(payload);
    if (result.sent) {
      console.log('[Notify:Email] Sent');
    }
  } catch (err) {
    console.warn('[Notify:Email] Failed:', err.message || err);
  }
}
