const ApiError = require('../utils/apiError');

/**
 * Enforce role-based access control on protected endpoints.
 */
const requireRole = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required.'));
  }
  if (!allowedRoles.includes(req.user.role)) {
    return next(new ApiError(403, 'Access denied. Insufficient permissions.'));
  }
  return next();
};

module.exports = { requireRole };
