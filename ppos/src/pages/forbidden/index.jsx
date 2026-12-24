import { ShieldAlert, ArrowLeft, LogOut } from "lucide-react";

import { useLocation, useNavigate } from "react-router-dom";

import useAuth from "../../hooks/useAuth";
import { navigationMenus } from "../../config/navigation";
import useCartStore from "../../stores/cartStore";
import usePermission from "../../hooks/usePermission";
import { showConfirm } from "../../utils/alertUtils";

const ForbiddenPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { logout } = useAuth();

  const { hasPermission } = usePermission();

  const clearCart = useCartStore((state) => state.clearCart);

  const accessibleRoute = navigationMenus.find((menu) =>
    hasPermission(menu.permission),
  );

  const requiredPermission = location.state?.permission;

  const handleLogout = async () => {
    const confirmed = await showConfirm(
      "ต้องการออกจากระบบหรือไม่?",
      "ออกจากระบบ",
    );

    if (!confirmed) return;

    clearCart();
    logout();

    navigate("/login", { replace: true });
  };

  return (
    <div className="flex h-full min-h-0 flex-col items-center justify-center overflow-y-auto p-4 sm:p-8">
      <div className="w-full max-w-md space-y-5 text-center">
        <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-primary-light text-primary sm:size-28">
          <ShieldAlert size={52} strokeWidth={1.5} />
        </div>

        <div>
          <p className="text-6xl font-bold text-primary sm:text-7xl">403</p>

          <h1 className="mt-3 text-xl font-semibold sm:text-2xl">
            ไม่มีสิทธิ์เข้าถึง
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-text-secondary">
            บัญชีของคุณไม่มีสิทธิ์เข้าถึงหน้านี้
            กรุณาติดต่อผู้ดูแลระบบหากต้องการสิทธิ์เพิ่มเติม
          </p>
        </div>

        {requiredPermission && (
          <div className="rounded-lg border border-border bg-white p-3">
            <p className="text-xs text-text-secondary">Required Permission</p>

            <p className="mt-1 break-all font-mono text-sm text-primary">
              {requiredPermission}
            </p>
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          {accessibleRoute && (
            <button
              type="button"
              onClick={() =>
                navigate(accessibleRoute.path, {
                  replace: true,
                })
              }
              className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
            >
              <ArrowLeft size={18} />
              กลับหน้าหลัก
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-white px-5 text-sm transition-colors hover:bg-background"
          >
            <LogOut size={18} />
            ออกจากระบบ
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForbiddenPage;
