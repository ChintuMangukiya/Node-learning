const express = require('express');
const router = express.Router();

const authController = require('./auth.controller');
const { validate } = require('../../middlewares/validate.middleware');
const { verifyJWT } = require('../../middlewares/auth.middleware');
const { authLimiter } = require('../../middlewares/rateLimiter.middleware');
const {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
} = require('./auth.validation');

// ─── Public Routes (no token needed) ─────────────────────────────────────────
router.post('/register',      authLimiter, validate(registerSchema), authController.register);
router.post('/login',         authLimiter, validate(loginSchema),    authController.login);
router.post('/refresh-token', validate(refreshTokenSchema),          authController.refreshToken);

// Email verification — user clicks link in their inbox
// GET because the user opens this URL directly in browser
router.get('/verify-email/:token', authController.verifyEmail);

// ─── Protected Routes (token required) ────────────────────────────────────────
router.post('/logout',               verifyJWT, authController.logout);
router.post('/resend-verification',  verifyJWT, authController.resendVerificationEmail);

module.exports = router;