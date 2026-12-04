// =======================================================
// ANU HOME FOODS - Role-Based Authorization Middleware
// Always runs after authenticateUser; relies solely on the
// database-hydrated req.user, never client-supplied role fields.
// =======================================================

import { ADMIN_ROLES, hasAnyRole } from '../config/roles.js';

export const requireRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    const isActive = req.user.is_active !== undefined ? Boolean(Number(req.user.is_active)) : true;
    if (!isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is deactivated. Access denied.'
      });
    }

    if (!hasAnyRole(req.user.role, allowedRoles)) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Insufficient permissions.'
      });
    }

    next();
  };
};

export const requireAdmin = requireRoles(...ADMIN_ROLES);
