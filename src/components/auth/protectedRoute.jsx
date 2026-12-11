import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { LoaderCircle } from "lucide-react";

import useAuth from "../../hooks/useAuth";

import {
  hasPermission,
} from "../../utils/permissionUtils";

const ProtectedRoute = ({
  permission,
  children,
}) => {
  const location = useLocation();

  const {
    role,
    isAuthenticated,
    isLoading,
  } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-full min-h-40 items-center justify-center bg-background">
        <LoaderCircle
          size={28}
          className="animate-spin text-primary"
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (
    permission &&
    !hasPermission(role, permission)
  ) {
    return (
      <Navigate
        to="/forbidden"
        replace
        state={{
          from: location.pathname,
          permission,
        }}
      />
    );
  }

  return children ?? <Outlet />;
};

export default ProtectedRoute;