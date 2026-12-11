import useAuth from "./useAuth";

import {
  getRolePermissions,
  hasPermission as checkPermission,
  hasAnyPermission as checkAnyPermission,
  hasAllPermissions as checkAllPermissions,
} from "../utils/permissionUtils";

const usePermission = () => {
  const {
    role,
    isAuthenticated,
    isLoading,
  } = useAuth();

  const permissions = isAuthenticated
    ? getRolePermissions(role)
    : [];

  const hasPermission = (permission) => {
    return (
      isAuthenticated &&
      checkPermission(role, permission)
    );
  };

  const hasAnyPermission = (permissions = []) => {
    return (
      isAuthenticated &&
      checkAnyPermission(role, permissions)
    );
  };

  const hasAllPermissions = (permissions = []) => {
    return (
      isAuthenticated &&
      checkAllPermissions(role, permissions)
    );
  };

  return {
    permissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    isLoading,
  };
};

export default usePermission;