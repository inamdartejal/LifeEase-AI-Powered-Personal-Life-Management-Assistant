const env = require('../config/env');

const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'An unexpected server error occurred.';

  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = `File exceeds the maximum allowed size of ${env.maxFileSizeMb} MB.`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(' ');
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `A record with this ${field} already exists.`;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier format.';
  }

  if (statusCode >= 500 && env.nodeEnv !== 'test') {
    console.error('[API Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message: statusCode >= 500 && env.nodeEnv === 'production'
      ? 'Internal server error. Please try again later.'
      : message,
  });
};

module.exports = { notFoundHandler, errorHandler };
