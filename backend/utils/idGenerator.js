const crypto = require('crypto');

/**
 * Generate a human-readable, collision-resistant reference ID.
 * Examples: LST-2026-4F9A1C, FND-2026-8B2E0D, CLM-2026-9A3C7E
 */
const generateReferenceId = (prefix = 'ITM') => {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${prefix}-${year}-${suffix}`;
};

module.exports = { generateReferenceId };
