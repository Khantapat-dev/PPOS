import { Outlet } from "react-router-dom";
import Header from "./header";
import Sidebar from "./sidebar";
import BottomNavigation from "./bottomNavigation";
import useCustomerDisplay from "../hooks/useCustomerDisplay";
import usePermission from "../hooks/usePermission";
import { PERMISSIONS } from "../config/permission";
import useCartDisplaySync from "../hooks/useCartDisplaySync";

const MainLayout = () => {
  const { hasPermission } = usePermission();

  const canOpenCustomerDisplay = hasPermission(
    PERMISSIONS.CUSTOMER_DISPLAY_OPEN,
  );

  const canSyncCart =
    canOpenCustomerDisplay && hasPermission(PERMISSIONS.POS_VIEW);

  // Sync initial cart before starting publisher
  useCartDisplaySync(canSyncCart);

  useCustomerDisplay("publisher", canOpenCustomerDisplay);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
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
