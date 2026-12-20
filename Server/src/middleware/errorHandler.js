import { env } from '../config/env.js';

export const notFoundHandler = (req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
};

export const errorHandler = (err, _req, res, _next) => {
  const status = err.statusCode || (err.code === 11000 ? 409 : err.name === 'CastError' ? 400 : 500);

  let message = err.message || 'Internal server error.';
  if (err.code === 11000) {
    message = 'A record with that unique value already exists.';
  } else if (err.name === 'CastError') {
    message = 'Invalid identifier format.';
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    message = 'Image exceeds the 8 MB upload limit.';
  } else if (status === 500 && env.isProd) {
    message = 'Internal server error.';
  }

  if (status >= 500) {
    console.error('[Server Error]', err);
  }

  res.status(status).json({
    error: message,
    ...(env.isProd ? {} : { stack: err.stack }),
  });
};
