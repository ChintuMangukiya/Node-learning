const ApiError = require('../utils/ApiError');
const logger = require('../config/logger');

// Global error handler middleware
// Must have 4 parameters (err, req, res, next) for Express to treat it as error handler
// Must be registered LAST in app.js after all routes

const errorMiddleware = (err, req, res, next) => {

  // Log every error
  logger.error(`${req.method} ${req.url} — ${err.message}`);

  // Our own ApiError (known, controlled errors)
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors || [],
    });
  }

  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    const messages = err.errors.map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors: messages,
    });
  }

  // Sequelize unique constraint error (e.g. duplicate email)
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      message: 'Resource already exists',
      errors: err.errors.map((e) => e.message),
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token',
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Token expired',
    });
  }

  // Unknown/unexpected errors — never expose internals in production
  logger.error(err.stack);
  return res.status(500).json({
    success: false,
    message: 'Internal Server Error',
  });
};

module.exports = { errorMiddleware };