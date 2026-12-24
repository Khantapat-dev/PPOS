import { Navigate, Outlet, useLocation } from "react-router-dom";

import { LoaderCircle } from "lucide-react";

import useAuth from "../../hooks/useAuth";

import { hasPermission } from "../../utils/permissionUtils";
import { navigationMenus } from "../../config/navigation";

const ProtectedRoute = ({ permission, children }) => {
  const location = useLocation();

  const { role, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-dvh items-center justify-center bg-background">
        <LoaderCircle size={28} className="animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (permission && !hasPermission(role, permission)) {
    const accessibleRoute = navigationMenus.find((menu) =>
      hasPermission(role, menu.permission),
    );

    return <Navigate to={accessibleRoute?.path ?? "/forbidden"} replace />;
  }

  return children ?? <Outlet />;
};

export default ProtectedRoute;
