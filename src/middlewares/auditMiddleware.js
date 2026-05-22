const { AuditLog } = require('../models');

const logAudit = (action, entity) => {
  return async (req, res, next) => {
    // We'll capture the original res.send to log AFTER the response is sent
    const originalSend = res.send;

    res.send = function (data) {
      res.send = originalSend;
      
      // Only log successful modifications
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const auditData = {
          userId: req.user ? req.user.id : null,
          action,
          entity,
          entityId: req.params.id || null,
          newValues: req.body,
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
        };

        AuditLog.create(auditData).catch(err => console.error('Audit log creation failed:', err));
      }

      return res.send(data);
    };

    next();
  };
};

module.exports = { logAudit };
