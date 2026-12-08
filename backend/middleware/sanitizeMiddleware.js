const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');

/**
 * Recursively strip MongoDB operator keys ($...) and dotted keys to prevent NoSQL injection.
 */
const sanitizeObject = (value) => {
  if (Array.isArray(value)) {
    return value.map(sanitizeObject);
  }
  if (value !== null && typeof value === 'object' && !(value instanceof Date)) {
    const clean = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }
      clean[key] = sanitizeObject(val);
    }
    return clean;
  }
  return value;
};

const sanitizeInputs = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeObject(req.body);
  }
  if (req.params && typeof req.params === 'object') {
    for (const [key, val] of Object.entries(req.params)) {
      if (typeof val === 'string' && (val.includes('$') || val.includes('\0'))) {
        return next(new ApiError(400, `Invalid parameter: ${key}`));
      }
    }
  }
  if (req.query && typeof req.query === 'object') {
    for (const [key, val] of Object.entries(req.query)) {
      if (key.startsWith('$') || (typeof val === 'object' && val !== null)) {
        return next(new ApiError(400, `Invalid query parameter: ${key}`));
      }
    }
  }
  return next();
};

const validateRequest = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    const formatted = result.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    return next(new ApiError(400, formatted[0]?.message || 'Validation failed', formatted));
  }
  return next();
};

module.exports = {
  sanitizeInputs,
  validateRequest,
  sanitizeObject,
};
