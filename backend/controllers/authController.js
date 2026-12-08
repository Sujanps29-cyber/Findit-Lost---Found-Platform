const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const { asyncHandler } = require('../middleware/errorMiddleware');
const { logAudit } = require('../services/auditService');
const { sendEmail } = require('../services/emailService');

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

const signAccessToken = (user) =>
  jwt.sign(
    { sub: user._id.toString(), role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m' }
  );

const signRefreshToken = (user, rememberMe = false) =>
  jwt.sign(
    { sub: user._id.toString(), rememberMe },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: rememberMe
        ? process.env.JWT_REMEMBER_EXPIRES_IN || '30d'
        : process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    }
  );

const getCookieOptions = (maxAgeMs) => {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    maxAge: maxAgeMs,
    path: '/',
  };
};

const attachAuthCookies = (res, accessToken, refreshToken, rememberMe = false) => {
  const accessMaxAge = 15 * 60 * 1000;
  const refreshMaxAge = (rememberMe ? 30 : 7) * 24 * 60 * 60 * 1000;
  res.cookie('findit_access_token', accessToken, getCookieOptions(accessMaxAge));
  res.cookie('findit_refresh_token', refreshToken, getCookieOptions(refreshMaxAge));
};

const clearAuthCookies = (res) => {
  const isProd = process.env.NODE_ENV === 'production';
  const baseOpts = {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    path: '/',
  };
  res.clearCookie('findit_access_token', baseOpts);
  res.clearCookie('findit_refresh_token', baseOpts);
};

/**
 * POST /api/auth/register
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, termsAccepted } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    phone: phone.trim(),
    passwordHash,
    role: 'user', // Never accept client-supplied role
    accountStatus: 'active',
    termsAccepted: Boolean(termsAccepted),
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, false);
  user.refreshTokenHash = hashToken(refreshToken);
  user.lastLoginAt = new Date();
  await user.save();

  attachAuthCookies(res, accessToken, refreshToken, false);

  await logAudit({
    actor: user._id,
    actorEmail: user.email,
    action: 'USER_REGISTERED',
    targetType: 'User',
    targetId: user._id,
    req,
  });

  await sendEmail({
    to: user.email,
    subject: 'Welcome to FindIt – Smart Lost & Found Platform',
    text: `Hello ${user.name},\n\nYour FindIt account has been created successfully. You can now report lost or found items and manage verified ownership claims.\n\nRegards,\nFindIt Team`,
  });

  return sendSuccess(res, 201, 'Account registered successfully.', {
    user: user.toSafeJSON(),
    accessToken,
  });
});

/**
 * POST /api/auth/login
 */
const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe = false } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select(
    '+passwordHash +refreshTokenHash'
  );

  if (!user) {
    throw new ApiError(401, 'Invalid email address or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email address or password.');
  }

  if (user.accountStatus === 'suspended') {
    throw new ApiError(403, 'Your account has been suspended. Please contact an administrator.');
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, Boolean(rememberMe));
  user.refreshTokenHash = hashToken(refreshToken);
  user.lastLoginAt = new Date();
  await user.save();

  attachAuthCookies(res, accessToken, refreshToken, Boolean(rememberMe));

  await logAudit({
    actor: user._id,
    actorEmail: user.email,
    action: 'USER_LOGIN',
    targetType: 'User',
    targetId: user._id,
    metadata: { rememberMe: Boolean(rememberMe) },
    req,
  });

  return sendSuccess(res, 200, 'Signed in successfully.', {
    user: user.toSafeJSON(),
    accessToken,
  });
});

/**
 * POST /api/auth/refresh
 */
const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.findit_refresh_token || req.body?.refreshToken;
  if (!token) {
    throw new ApiError(401, 'Refresh session not found. Please log in again.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
  } catch {
    clearAuthCookies(res);
    throw new ApiError(401, 'Refresh session expired. Please log in again.');
  }

  const user = await User.findById(decoded.sub).select('+refreshTokenHash');
  if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(token)) {
    clearAuthCookies(res);
    throw new ApiError(401, 'Session is no longer valid. Please log in again.');
  }

  if (user.accountStatus === 'suspended') {
    clearAuthCookies(res);
    throw new ApiError(403, 'Your account has been suspended.');
  }

  const newAccessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user, Boolean(decoded.rememberMe));
  user.refreshTokenHash = hashToken(newRefreshToken);
  await user.save();

  attachAuthCookies(res, newAccessToken, newRefreshToken, Boolean(decoded.rememberMe));

  return sendSuccess(res, 200, 'Session refreshed.', {
    user: user.toSafeJSON(),
    accessToken: newAccessToken,
  });
});

/**
 * POST /api/auth/logout
 */
const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.findit_refresh_token;
  if (req.user) {
    await User.findByIdAndUpdate(req.user._id, { $unset: { refreshTokenHash: 1 } });
    await logAudit({
      actor: req.user._id,
      actorEmail: req.user.email,
      action: 'USER_LOGOUT',
      targetType: 'User',
      targetId: req.user._id,
      req,
    });
  } else if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      await User.findByIdAndUpdate(decoded.sub, { $unset: { refreshTokenHash: 1 } });
    } catch {
      // Ignore expired cookie during logout
    }
  }

  clearAuthCookies(res);
  return sendSuccess(res, 200, 'Logged out successfully.');
});

/**
 * GET /api/auth/me
 */
const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, 200, 'Profile fetched.', {
    user: req.user.toSafeJSON(),
  });
});

/**
 * PATCH /api/auth/profile
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const updates = {};
  if (name && name.trim().length >= 2) updates.name = name.trim();
  if (phone && /^[+\d\s()-]{7,20}$/.test(phone.trim())) updates.phone = phone.trim();

  const updated = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  await logAudit({
    actor: req.user._id,
    actorEmail: req.user.email,
    action: 'USER_PROFILE_UPDATED',
    targetType: 'User',
    targetId: req.user._id,
    req,
  });

  return sendSuccess(res, 200, 'Profile updated successfully.', {
    user: updated.toSafeJSON(),
  });
});

/**
 * POST /api/auth/forgot-password
 */
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase().trim() });

  if (user && user.accountStatus === 'active') {
    const rawToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = hashToken(rawToken);
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5174';
    const resetLink = `${clientUrl}/reset-password?token=${rawToken}`;

    await sendEmail({
      to: user.email,
      subject: 'FindIt Password Reset Request',
      text: `You requested a password reset for your FindIt account.\n\nReset link (valid for 30 minutes): ${resetLink}\n\nIf you did not request this, ignore this email.`,
    });

    if (process.env.NODE_ENV === 'development') {
      console.info(`[Auth:DevResetLink] Email=${user.email} | Link=${resetLink}`);
    }

    await logAudit({
      actor: user._id,
      actorEmail: user.email,
      action: 'PASSWORD_RESET_REQUESTED',
      targetType: 'User',
      targetId: user._id,
      req,
    });
  }

  return sendSuccess(
    res,
    200,
    'If an active account exists with that email, password reset instructions have been sent.'
  );
});

/**
 * POST /api/auth/reset-password
 */
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashed = hashToken(token);

  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+passwordHash +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new ApiError(400, 'Reset token is invalid or has expired.');
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  user.refreshTokenHash = undefined;
  await user.save();

  await logAudit({
    actor: user._id,
    actorEmail: user.email,
    action: 'PASSWORD_RESET_COMPLETED',
    targetType: 'User',
    targetId: user._id,
    req,
  });

  return sendSuccess(res, 200, 'Password has been reset successfully. You can now log in.');
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
};
