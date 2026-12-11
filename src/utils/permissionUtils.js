import { ALL_PERMISSIONS } from "../config/permission";

const getUserRole = (user, roles = []) => {
  if (!user || !user.isActive) {
    return null;
  }

  return (
    roles.find(
      (role) =>
        role.id === user.roleId &&
        role.isActive,
    ) ?? null
  );
};

const getRolePermissions = (role) => {
  if (!role || !role.isActive) {
    return [];
  }

  if (!Array.isArray(role.permissions)) {
    return [];
  }

  if (role.permissions.includes("*")) {
    return [...ALL_PERMISSIONS];
  }

  return ALL_PERMISSIONS.filter((permission) =>
    role.permissions.includes(permission),
  );
};

const hasPermission = (role, permission) => {
  if (!ALL_PERMISSIONS.includes(permission)) {
    return false;
  }

  return getRolePermissions(role).includes(
    permission,
  );
};

const hasAnyPermission = (
  role,
  permissions = [],
) => {
  return permissions.some((permission) =>
    hasPermission(role, permission),
  );
};

const hasAllPermissions = (
  role,
  permissions = [],
) => {
  if (permissions.length === 0) {
    return false;
  }

  return permissions.every((permission) =>
    hasPermission(role, permission),
  );
};

export {
  getUserRole,
  getRolePermissions,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
};