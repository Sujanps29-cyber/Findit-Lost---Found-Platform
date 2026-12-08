const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/apiError');

const extractAccessToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies.findit_access_token) {
    return req.cookies.findit_access_token;
  }
  return null;
};

/**
 * Require a valid JWT access token and active user account.
 */
const authenticate = async (req, res, next) => {
  try {
    const token = extractAccessToken(req);
    if (!token) {
      throw new ApiError(401, 'Authentication required. Please log in.');
    }

    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret) {
      throw new ApiError(500, 'Server authentication secret is not configured.');
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.sub);

    if (!user) {
      throw new ApiError(401, 'Account not found or session expired.');
    }
    if (user.accountStatus === 'suspended') {
      throw new ApiError(403, 'Your account has been suspended. Please contact support.');
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Session expired. Please refresh your token or log in again.'));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(new ApiError(401, 'Invalid authentication token.'));
    }
    next(err);
  }
};

/**
 * Attach req.user if a valid token is present, without blocking anonymous requests.
 */
const optionalAuthenticate = async (req, res, next) => {
  try {
    const token = extractAccessToken(req);
    if (!token || !process.env.JWT_ACCESS_SECRET) {
      return next();
    }
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.sub);
    if (user && user.accountStatus === 'active') {
      req.user = user;
    }
  } catch {
    // Ignore invalid/expired optional tokens on public endpoints
  }
  next();
};

module.exports = {
  authenticate,
  optionalAuthenticate,
  extractAccessToken,
};
