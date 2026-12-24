import { PERMISSIONS, ALL_PERMISSIONS } from "../config/permission";

const requirements = {
  // POS
  [PERMISSIONS.POS_VIEW]: ["PRODUCT_VIEW", "ORDER_CREATE"],
  [PERMISSIONS.POS_CREATE_ORDER]: ["ORDER_CREATE"],
  [PERMISSIONS.POS_PAYMENT]: ["PAYMENT_CREATE"],

  // Orders
  [PERMISSIONS.ORDERS_VIEW]: ["ORDER_VIEW"],
  [PERMISSIONS.ORDERS_PRINT]: ["ORDER_VIEW"],
  [PERMISSIONS.ORDERS_CANCEL]: ["ORDER_CANCEL"],

  // Reports
  [PERMISSIONS.REPORTS_VIEW]: ["REPORT_VIEW"],
  [PERMISSIONS.REPORTS_EXPORT]: ["REPORT_VIEW", "REPORT_EXPORT"],

  // Stock
  [PERMISSIONS.STOCK_VIEW]: ["PRODUCT_VIEW", "INVENTORY_VIEW"],
  [PERMISSIONS.STOCK_CREATE]: ["PRODUCT_CREATE"],
  [PERMISSIONS.STOCK_UPDATE]: ["PRODUCT_UPDATE"],
  [PERMISSIONS.STOCK_TOGGLE]: ["PRODUCT_TOGGLE"],
  [PERMISSIONS.STOCK_ADJUST]: ["INVENTORY_ADJUST"],

  // Categories
  [PERMISSIONS.CATEGORIES_VIEW]: ["CATEGORY_VIEW"],

  [PERMISSIONS.CATEGORIES_CREATE]: ["CATEGORY_VIEW", "CATEGORY_CREATE"],

  [PERMISSIONS.CATEGORIES_UPDATE]: ["CATEGORY_VIEW", "CATEGORY_UPDATE"],

  [PERMISSIONS.CATEGORIES_MANAGE]: [
    "CATEGORY_VIEW",
    "CATEGORY_CREATE",
    "CATEGORY_UPDATE",
  ],

  // Settings
  [PERMISSIONS.SETTINGS_VIEW]: ["SETTINGS_VIEW"],
  [PERMISSIONS.SETTINGS_UPDATE]: ["SETTINGS_UPDATE"],

  // Users
  [PERMISSIONS.USERS_VIEW]: ["USER_VIEW"],
  [PERMISSIONS.USERS_MANAGE]: ["*"],

  // Roles
  [PERMISSIONS.ROLES_VIEW]: ["ROLE_VIEW"],
  [PERMISSIONS.ROLES_MANAGE]: ["*"],
};

const getUserRole = (user, roles = []) => {
  if (!user || !user.isActive) return null;

  return roles.find((role) => role.id === user.roleId && role.isActive) ?? null;
};

const hasPermission = (role, permission) => {
  if (!role || role.isActive === false) {
    return false;
  }

  if (!ALL_PERMISSIONS.includes(permission)) {
    return false;
  }

  const required = requirements[permission];

  if (!Array.isArray(required)) {
    return false;
  }

  const permissions = role.permissions;

  if (!Array.isArray(permissions)) {
    return false;
  }

  if (permissions.includes("*")) {
    return true;
  }

  return required.every((item) => permissions.includes(item));
};

const getRolePermissions = (role) =>
  ALL_PERMISSIONS.filter((permission) => hasPermission(role, permission));

const hasAnyPermission = (role, permissions = []) =>
  permissions.some((permission) => hasPermission(role, permission));

const hasAllPermissions = (role, permissions = []) =>
  permissions.length > 0 &&
  permissions.every((permission) => hasPermission(role, permission));

export {
  getUserRole,
  getRolePermissions,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
};
