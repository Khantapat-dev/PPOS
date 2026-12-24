import usePermission from "../../hooks/usePermission";

const PermissionGuard = ({
  permission,
  permissions,
  mode = "all",
  fallback = null,
  children,
}) => {
  const {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isLoading,
  } = usePermission();

  if (isLoading) {
    return null;
  }

  let allowed = false;

  if (permission) {
    allowed = hasPermission(permission);
  } else if (Array.isArray(permissions)) {
    allowed =
      mode === "any"
        ? hasAnyPermission(permissions)
        : hasAllPermissions(permissions);
  }

  return allowed ? children : fallback;
};

export default PermissionGuard;