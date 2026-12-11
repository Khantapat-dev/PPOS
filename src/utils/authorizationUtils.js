import useAuthStore from "../stores/authStore";

import {
  getUserRole,
  hasPermission,
  hasAllPermissions,
  hasAnyPermission,
} from "./permissionUtils";

const createAuthorizationError = (message, status) => {
  const error = new Error(message);

  error.status = status;

  return error;
};

const requireAuth = (database) => {
  const { userId } = useAuthStore.getState();

  const user = database.users.find((item) => item.id === userId);

  if (!user || !user.isActive) {
    throw createAuthorizationError("กรุณาเข้าสู่ระบบ", 401);
  }

  const role = getUserRole(user, database.roles);

  if (!role) {
    throw createAuthorizationError("สิทธิ์ของผู้ใช้งานไม่สามารถใช้งานได้", 403);
  }

  return { user, role };
};

const requirePermission = (database, permission) => {
  const session = requireAuth(database);

  if (!hasPermission(session.role, permission)) {
    throw createAuthorizationError("คุณไม่มีสิทธิ์ดำเนินการนี้", 403);
  }

  return session;
};

const requireAllPermissions = (database, permissions) => {
  const session = requireAuth(database);

  if (!hasAllPermissions(session.role, permissions)) {
    throw createAuthorizationError("คุณไม่มีสิทธิ์ดำเนินการนี้", 403);
  }

  return session;
};

const requireAnyPermission = (database, permissions) => {
  const session = requireAuth(database);

  if (!hasAnyPermission(session.role, permissions)) {
    throw createAuthorizationError("คุณไม่มีสิทธิ์ดำเนินการนี้", 403);
  }

  return session;
};

export { requireAuth, requirePermission, requireAllPermissions, requireAnyPermission };
