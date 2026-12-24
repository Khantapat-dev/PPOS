import { Outlet } from "react-router-dom";
import Header from "./header";
import Sidebar from "./sidebar";
import BottomNavigation from "./bottomNavigation";
import useCustomerDisplay from "../hooks/useCustomerDisplay";
import usePermission from "../hooks/usePermission";
import { PERMISSIONS } from "../config/permission";
import useCartDisplaySync from "../hooks/useCartDisplaySync";
import useAuth from "../hooks/useAuth";
import useAuthStore from "../stores/authStore";

import { PUBLISHER_DISPLAY_ID } from "../config/customerDisplay";

const MainLayout = () => {
  const { hasPermission } = usePermission();

  const { merchant, isAuthenticated } = useAuth();

  const userSessionId = useAuthStore((state) => state.userSession?.id);

  const canOpenCustomerDisplay = isAuthenticated && Boolean(userSessionId);

  const canSyncCart =
    canOpenCustomerDisplay && hasPermission(PERMISSIONS.POS_VIEW);

  // Sync cart before starting publisher
  useCartDisplaySync(canSyncCart, userSessionId);

  useCustomerDisplay(
    "publisher",
    canOpenCustomerDisplay,
    PUBLISHER_DISPLAY_ID,
    {
      merchantName: merchant?.name ?? "",
      sessionKey: userSessionId,
    },
  );

  return (
    <div
      data-ppos-display-id={
        canOpenCustomerDisplay ? PUBLISHER_DISPLAY_ID : undefined
      }
      className="flex h-dvh flex-col overflow-hidden bg-background"
    >
      <Header />

      <div className="flex min-h-0 flex-1">
        <Sidebar />

        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
      <BottomNavigation />
    </div>
  );
};

export default MainLayout;
