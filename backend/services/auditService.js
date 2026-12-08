const AuditLog = require('../models/AuditLog');

/**
 * Record an audit log entry cleanly without interrupting primary business logic.
 */
const logAudit = async ({ actor, actorEmail, action, targetType, targetId = '', metadata = {}, req = null }) => {
  try {
    const ipAddress = req
      ? req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || ''
      : '';
    await AuditLog.create({
      actor: actor || undefined,
      actorEmail: actorEmail || 'system',
      action,
      targetType,
      targetId: targetId ? String(targetId) : '',
      metadata,
      ipAddress,
    });
  } catch (err) {
    // Audit logging should never crash a valid request; log to stderr for observability.
    console.error('AuditLog write failed:', err.message);
  }
};

module.exports = { logAudit };
