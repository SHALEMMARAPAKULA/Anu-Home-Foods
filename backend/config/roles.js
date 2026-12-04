// =======================================================
// ANU HOME FOODS - Extensible Role Definitions (RBAC)
// Future roles (SUPER_ADMIN, STAFF, DELIVERY_AGENT) can be
// added to route guards without rewriting auth middleware.
// =======================================================

export const ROLES = Object.freeze({
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
  STAFF: 'STAFF',
  DELIVERY_AGENT: 'DELIVERY_AGENT'
});

export const ADMIN_ROLES = Object.freeze([
  ROLES.ADMIN,
  ROLES.SUPER_ADMIN
]);

export const hasAnyRole = (userRole, allowedRoles = []) => {
  if (!userRole || typeof userRole !== 'string') return false;
  const normalized = userRole.trim().toUpperCase();
  return allowedRoles.some(role => role.toUpperCase() === normalized);
};
