import { NavLink } from "react-router-dom";
import { navigationMenus } from "../config/navigation";
import usePermission from "../hooks/usePermission";

const BottomNavigation = () => {
  const { hasPermission } = usePermission();

  const visibleMenus = navigationMenus.filter((menu) =>
    hasPermission(menu.permission),
  );
  return (
    <nav
      aria-label="เมนูหลักบนมือถือ"
      className="shrink-0 border-t border-border bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="flex h-16 items-center gap-1 px-2">
        {visibleMenus.map((menu) => {
          const Icon = menu.icon;

          return (
            <NavLink
              key={menu.path}
              to={menu.path}
              end={menu.path === "/"}
              className={({ isActive }) =>
                `flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg transition-colors ${
                  isActive
                    ? "bg-primary-light text-primary"
                    : "text-text-secondary hover:bg-background hover:text-primary"
                }`
              }
            >
              <Icon size={22} strokeWidth={1.7} />

              <span className="text-[10px] font-medium">{menu.name}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNavigation;
