const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const parseBoolean = (val, fallback = false) => {
  if (val === undefined || val === null || val === '') return fallback;
  return String(val).toLowerCase() === 'true';
};

const parseIntSafe = (val, fallback) => {
  const n = Number.parseInt(val, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

const env = {
  port: parseIntSafe(process.env.PORT, 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lifeease',
  enableAtlasVectorSearch: parseBoolean(process.env.ENABLE_ATLAS_VECTOR_SEARCH, false),
  atlasVectorIndexName: process.env.ATLAS_VECTOR_INDEX_NAME || 'lifeease_chunk_vector_index',

  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'lifeease-dev-only-change-in-production-secret-key'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',

  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  geminiEmbeddingModel: process.env.GEMINI_EMBEDDING_MODEL || 'gemini-embedding-001',

  storageProvider: (process.env.STORAGE_PROVIDER || 'local').toLowerCase(),
  maxFileSizeMb: parseIntSafe(process.env.MAX_FILE_SIZE_MB, 20),
  uploadsRoot: path.resolve(__dirname, '../uploads/private'),

  cloudinary: {
    cloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
    apiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
    apiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
    folder: process.env.CLOUDINARY_FOLDER || 'lifeease-private',
  },

  smtp: {
    host: (process.env.SMTP_HOST || '').trim(),
    port: parseIntSafe(process.env.SMTP_PORT, 587),
    secure: parseBoolean(process.env.SMTP_SECURE, false),
    user: (process.env.SMTP_USER || '').trim(),
    pass: (process.env.SMTP_PASS || '').trim(),
    from: process.env.SMTP_FROM || 'LifeEase Alerts <no-reply@lifeease.local>',
  },

  reminderCronSchedule: process.env.REMINDER_CRON_SCHEDULE || '0 * * * *',
  enableScheduler: parseBoolean(process.env.ENABLE_SCHEDULER, true),
};

env.isGeminiConfigured = Boolean(
  env.geminiApiKey && !env.geminiApiKey.startsWith('your_gemini_api_key')
);
env.isCloudinaryConfigured = Boolean(
  env.storageProvider === 'cloudinary' &&
    env.cloudinary.cloudName &&
    env.cloudinary.apiKey &&
    env.cloudinary.apiSecret
);
env.isSmtpConfigured = Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);

module.exports = env;
