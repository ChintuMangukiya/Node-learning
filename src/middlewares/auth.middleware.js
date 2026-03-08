const jwt = require('jsonwebtoken');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');

// Verify JWT access token
// Attach decoded user info to req.user for downstream use

const verifyJWT = (req, res, next) => {
  // Token comes in Authorization header as: "Bearer <token>"
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return next(new ApiError(401, 'Access token required'));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = decoded; // { userId, role, iat, exp }
    next();
  } catch (err) {
    return next(new ApiError(401, 'Invalid or expired access token'));
  }
};

// Role-based authorization
// Usage: router.delete('/user/:id', verifyJWT, authorize('admin'), ...)

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(403, `Access denied. Required roles: ${roles.join(', ')}`)
      );
    }
    next();
  };
};

module.exports = { verifyJWT, authorize };