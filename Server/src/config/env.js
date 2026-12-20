import dotenv from 'dotenv';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';

if (isProd) {
  const required = ['MONGODB_URI', 'JWT_SECRET', 'CLIENT_URL'];
  const missing = required.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required production env vars: ${missing.join(', ')}`);
  }
  if (process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be at least 32 characters in production.');
  }
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT) || 5000,
  clientOrigins: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean),
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sumit_portfolio_crm',
  jwtSecret:
    process.env.JWT_SECRET ||
    'dev-only-insecure-secret-change-in-env-min-32-chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  cookieName: process.env.COOKIE_NAME || 'portfolio_crm_session',
  adminEmail: (process.env.ADMIN_EMAIL || 'smithdhande@gmail.com').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'ChangeMeStrong!2026',
  adminName: process.env.ADMIN_NAME || 'Sumit Vijay Dhande',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    folder: process.env.CLOUDINARY_FOLDER || 'sumit-portfolio',
  },
  notifications: {
    notifyEmail: (process.env.NOTIFY_EMAIL || process.env.ADMIN_EMAIL || 'smithdhande@gmail.com').trim(),
    smtpHost: (process.env.SMTP_HOST || 'smtp.gmail.com').trim(),
    smtpPort: Number(process.env.SMTP_PORT) || 587,
    smtpSecure: process.env.SMTP_SECURE === 'true',
    smtpUser: (process.env.SMTP_USER || '').trim(),
    smtpPass: (process.env.SMTP_PASS || '').trim(),
    whatsappWebhookUrl: (process.env.WHATSAPP_WEBHOOK_URL || '').trim(),
    twilioAccountSid: (process.env.TWILIO_ACCOUNT_SID || '').trim(),
    twilioAuthToken: (process.env.TWILIO_AUTH_TOKEN || '').trim(),
    twilioWhatsappFrom: (process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886').trim(),
    whatsappTo: (process.env.WHATSAPP_TO || '').trim(),
  },
};

export const isCloudinaryConfigured = () =>
  Boolean(
    env.cloudinary.cloudName &&
      env.cloudinary.apiKey &&
      env.cloudinary.apiSecret &&
      env.cloudinary.cloudName !== 'your_cloud_name'
  );
