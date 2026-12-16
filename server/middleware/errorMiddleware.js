/**
 * Catch-all middleware for unmatched API routes.
 */
function notFoundHandler(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

/**
 * Centralized Express error handler.
 * Normalizes Mongoose validation, CastError, duplicate key, and custom API errors.
 */
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected server error occurred.';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    const messages = Object.values(err.errors).map((item) => item.message);
    message = messages.join(' ');
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid resource identifier format.';
  } else if (err.code === 11000) {
    statusCode = 409;
    message = 'A record with that unique value already exists.';
  }

  if (statusCode === 500) {
    console.error('Server error:', err);
    if (process.env.NODE_ENV === 'production') {
      message = 'Internal server error.';
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
