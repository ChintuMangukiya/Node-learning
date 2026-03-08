const AuthService = require('./auth.service');
const ApiResponse = require('../../utils/ApiResponse');
const asyncHandler = require('../../utils/asyncHandler');

// POST /api/v1/auth/register
const register = asyncHandler(async (req, res) => {
  const result = await AuthService.register(req.body);
  res.status(201).json(new ApiResponse(201, result, result.message));
});

// POST /api/v1/auth/login
const login = asyncHandler(async (req, res) => {
  const result = await AuthService.login(req.body);
  res.status(200).json(new ApiResponse(200, result, 'Login successful'));
});

// GET /api/v1/auth/verify-email/:token
// User clicks link in email → hits this route
const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const result = await AuthService.verifyEmail(token);
  res.status(200).json(new ApiResponse(200, null, result.message));
});

// POST /api/v1/auth/resend-verification
// User requests a new verification email
const resendVerificationEmail = asyncHandler(async (req, res) => {
  // req.user set by verifyJWT middleware
  const result = await AuthService.resendVerificationEmail(req.user.userId);
  res.status(200).json(new ApiResponse(200, null, result.message));
});

// POST /api/v1/auth/refresh-token
const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  const tokens = await AuthService.refreshAccessToken(refreshToken);
  res.status(200).json(new ApiResponse(200, tokens, 'Token refreshed'));
});

// POST /api/v1/auth/logout
const logout = asyncHandler(async (req, res) => {
  await AuthService.logout(req.user.userId);
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

module.exports = {
  register,
  login,
  verifyEmail,
  resendVerificationEmail,
  refreshToken,
  logout,
};
