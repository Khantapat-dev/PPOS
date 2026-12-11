import {
  UserRound,
  LogOut,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import useAuth from "../hooks/useAuth";
import useCartStore from "../stores/cartStore";

const Header = () => {
  const navigate = useNavigate();

  const {
    user,
    role,
    logout,
  } = useAuth();

  const clearCart = useCartStore(
    (state) => state.clearCart,
  );

  const handleLogout = () => {
    const confirmed = window.confirm(
      "ต้องการออกจากระบบหรือไม่? รายการสินค้าในตะกร้าที่ยังไม่ได้บันทึกจะถูกล้าง",
    );

    if (!confirmed) return;

    clearCart();

    logout();

    navigate("/login", { replace: true });
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-white px-4 md:h-20 md:px-6">
      {/* Logo */}
      <div className="shrink-0 select-none text-3xl font-bold tracking-tight md:text-4xl">
        <span className="text-primary">P</span>
        POS
      </div>

      {/* User Profile */}
      <div className="flex min-w-0 items-center gap-2 md:gap-4">
        <div className="min-w-0 text-right">
          <p className="truncate text-sm font-medium md:text-base">
            <span className="hidden sm:inline">
              สวัสดี{" "}
            </span>

            {user?.name}
          </p>

          <p className="truncate text-xs text-text-secondary md:text-sm">
            {role?.name}
          </p>
        </div>

        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-primary md:size-12">
          <UserRound className="size-5 md:size-6" />
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          title="ออกจากระบบ"
          aria-label="ออกจากระบบ"
          className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border text-text-secondary transition-colors hover:border-danger hover:bg-red-50 hover:text-danger"
        >
          <LogOut size={19} />
        </button>
      </div>
    </header>
  );
};

export default Header;
