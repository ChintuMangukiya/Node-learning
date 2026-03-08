const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../user/user.model');
const ApiError = require('../../utils/ApiError');
const env = require('../../config/env');
const {
  sendVerificationEmail,
  sendEmailVerifiedConfirmation,
} = require('../../utils/emails/sendVerificationEmail');

// ─── Token Helpers ────────────────────────────────────────────────────────────

const generateAccessToken = (userId, role) => {
  return jwt.sign({ userId, role }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
};

const generateRefreshToken = (userId) => {
  return jwt.sign({ userId }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  });
};

const generateTokens = (userId, role) => {
  const accessToken = generateAccessToken(userId, role);
  const refreshToken = generateRefreshToken(userId);
  return { accessToken, refreshToken };
};

// ─── Auth Services ────────────────────────────────────────────────────────────

// Register — now sends verification email
const register = async ({ name, email, password }) => {
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new ApiError(409, 'Email already registered');
  }

  // Create user (password hashed via model hook)
  const user = await User.create({ name, email, password });

  // Generate email verification token (method on model instance)
  const rawToken = user.generateEmailVerifyToken();

  // Generate auth tokens
  const { accessToken, refreshToken } = generateTokens(user.id, user.role);

  // Save refreshToken + emailVerifyToken + emailVerifyExpiry
  await User.update(
    {
      refreshToken,
      emailVerifyToken: user.emailVerifyToken,
      emailVerifyExpiry: user.emailVerifyExpiry,
    },
    { where: { id: user.id } }
  );

  // Send verification email (don't await — don't block the response)
  // If email fails, user still registers — they can resend later
  sendVerificationEmail({ name: user.name, email: user.email, token: rawToken })
    .catch((err) => console.error('Email send failed:', err.message));

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    },
    accessToken,
    refreshToken,
    message: 'Registration successful. Please verify your email.',
  };
};

// Login — warn if email not verified
const login = async ({ email, password }) => {
  const user = await User.scope('withPassword').findOne({ where: { email } });

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isPasswordCorrect = await user.comparePassword(password);
  if (!isPasswordCorrect) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const { accessToken, refreshToken } = generateTokens(user.id, user.role);

  await User.update({ refreshToken }, { where: { id: user.id } });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    },
    accessToken,
    refreshToken,
    // Warn frontend if email not verified (but still let them login)
    emailVerified: user.isEmailVerified,
  };
};

// Verify Email — user clicks the link in their email
const verifyEmail = async (rawToken) => {
  // Hash the raw token to compare with what's stored in DB
  const hashedToken = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');

  // Find user with this token who hasn't verified yet
  const user = await User.scope('withVerifyToken').findOne({
    where: {
      emailVerifyToken: hashedToken,
      isEmailVerified: false,
    },
  });

  if (!user) {
    throw new ApiError(400, 'Invalid or already used verification token');
  }

  // Check if token has expired
  if (new Date() > new Date(user.emailVerifyExpiry)) {
    throw new ApiError(400, 'Verification token has expired. Please request a new one.');
  }

  // Mark email as verified and clear the token
  await User.update(
    {
      isEmailVerified: true,
      emailVerifyToken: null,
      emailVerifyExpiry: null,
    },
    { where: { id: user.id } }
  );

  // Send confirmation email
  sendEmailVerifiedConfirmation({ name: user.name, email: user.email })
    .catch((err) => console.error('Confirmation email failed:', err.message));

  return { message: 'Email verified successfully' };
};

// Resend Verification Email
const resendVerificationEmail = async (userId) => {
  const user = await User.scope('withVerifyToken').findByPk(userId);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (user.isEmailVerified) {
    throw new ApiError(400, 'Email is already verified');
  }

  // Generate a fresh token
  const rawToken = user.generateEmailVerifyToken();

  await User.update(
    {
      emailVerifyToken: user.emailVerifyToken,
      emailVerifyExpiry: user.emailVerifyExpiry,
    },
    { where: { id: user.id } }
  );

  await sendVerificationEmail({
    name: user.name,
    email: user.email,
    token: rawToken,
  });

  return { message: 'Verification email sent. Please check your inbox.' };
};

// Refresh Access Token
const refreshAccessToken = async (incomingRefreshToken) => {
  let decoded;
  try {
    decoded = jwt.verify(incomingRefreshToken, env.JWT_REFRESH_SECRET);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.scope('withRefreshToken').findByPk(decoded.userId);

  if (!user || user.refreshToken !== incomingRefreshToken) {
    throw new ApiError(401, 'Refresh token is invalid or has been used');
  }

  const { accessToken, refreshToken: newRefreshToken } = generateTokens(
    user.id,
    user.role
  );

  await User.update(
    { refreshToken: newRefreshToken },
    { where: { id: user.id } }
  );

  return { accessToken, refreshToken: newRefreshToken };
};

// Logout
const logout = async (userId) => {
  await User.update({ refreshToken: null }, { where: { id: userId } });
};

module.exports = {
  register,
  login,
  verifyEmail,
  resendVerificationEmail,
  refreshAccessToken,
  logout,
};