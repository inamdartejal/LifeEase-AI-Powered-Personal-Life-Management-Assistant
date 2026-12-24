const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const connectDB = require('./config/db');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');
const { startReminderScheduler, stopReminderScheduler } = require('./services/schedulerService');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const documentRoutes = require('./routes/documentRoutes');
const assistantRoutes = require('./routes/assistantRoutes');
const taskRoutes = require('./routes/taskRoutes');
const reminderRoutes = require('./routes/reminderRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const createApp = () => {
  const app = express();

  app.disable('x-powered-by');

  // Security headers
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  // Strict CORS configuration
  const allowedOrigins = env.clientUrl
    .split(',')
    .map((o) => o.trim().replace(/\/$/, ''))
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        if (env.nodeEnv !== 'production' && origin.startsWith('http://localhost:')) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Lightweight health & integration capability status (no secrets exposed)
  app.get('/api/health', (req, res) => {
    res.json({
      success: true,
      service: 'LifeEase API',
      status: 'ok',
      timestamp: new Date().toISOString(),
      capabilities: {
        geminiConfigured: env.isGeminiConfigured,
        storageProvider: env.isCloudinaryConfigured ? 'cloudinary' : 'local',
        smtpConfigured: env.isSmtpConfigured,
        atlasVectorSearch: env.enableAtlasVectorSearch,
        schedulerEnabled: env.enableScheduler,
      },
    });
  });

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/documents', documentRoutes);
  app.use('/api/assistant', assistantRoutes);
  app.use('/api/tasks', taskRoutes);
  app.use('/api/reminders', reminderRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  // Never serve server/uploads statically!

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

const startServer = async () => {
  if (!env.jwtSecret) {
    console.error('[Server] JWT_SECRET must be set in production.');
    process.exit(1);
  }

  await connectDB();
  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[Server] LifeEase API running on http://localhost:${env.port}`);
    console.log(
      `[Server] Gemini: ${env.isGeminiConfigured ? 'configured' : 'not configured'} | Storage: ${
        env.isCloudinaryConfigured ? 'cloudinary (private)' : 'local (private)'
      } | SMTP: ${env.isSmtpConfigured ? 'configured' : 'not configured'}`
    );
  });

  startReminderScheduler();

  const shutdown = () => {
    stopReminderScheduler();
    server.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

if (require.main === module) {
  startServer().catch((err) => {
    console.error('[Server] Failed to start:', err.message);
    process.exit(1);
  });
}

module.exports = { createApp };
