import { Outlet } from "react-router-dom";
import Header from "./header";
import Sidebar from "./sidebar";

const MainLayout = () => {
  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-background">
      <Header />

      <div className="flex min-h-0 flex-1">
        <Sidebar />

        <main className="min-w-0 flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;