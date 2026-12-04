// =======================================================
// ANU HOME FOODS - Extensible Frontend Role Helpers
// Mirrors backend RBAC roles for UI route guards only.
// Backend always enforces authorization independently.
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

export const hasAnyRole = (user, allowedRoles = []) => {
  if (!user || !user.role || typeof user.role !== 'string') return false;
  if (user.is_active === false) return false;
  const normalized = user.role.trim().toUpperCase();
  return allowedRoles.some(role => role.toUpperCase() === normalized);
};

export const isAdminUser = (user) => hasAnyRole(user, ADMIN_ROLES);
