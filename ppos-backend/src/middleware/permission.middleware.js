import { PERMISSIONS } from "../constants/permissions.js";

export function requirePermission(...requiredPermissions) {
  const validPermissions = Object.values(PERMISSIONS);

  if (
    requiredPermissions.length === 0 ||
    requiredPermissions.some(
      (permission) => !validPermissions.includes(permission),
    )
  ) {
    throw new Error("Invalid permission configuration");
  }

  return (req, res, next) => {
    if (!req.auth) {
      return res.status(401).json({
        success: false,
        message: "Authentication is required",
      });
    }

    const permissions = req.auth.permissions;

    if (!Array.isArray(permissions)) {
      return res.status(403).json({
        success: false,
        message: "Invalid user permissions",
      });
    }

    if (permissions.includes(PERMISSIONS.ALL)) {
      return next();
    }

    const hasPermission = requiredPermissions.every((permission) =>
      permissions.includes(permission),
    );

    if (!hasPermission) {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions",
      });
    }

    return next();
  };
}
