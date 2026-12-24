import { NavLink } from "react-router-dom";
import { navigationMenus } from "../config/navigation";
import usePermission from "../hooks/usePermission";

const Sidebar = () => {
  const { hasPermission } = usePermission();

  const visibleMenus = navigationMenus.filter((menu) =>
    hasPermission(menu.permission),
  );
  return (
    <aside className="hidden w-20 shrink-0 border-r border-border bg-white md:block">
      <nav aria-label="เมนูหลัก" className="flex flex-col gap-2 p-2 pt-4">
        {visibleMenus.map((menu) => {
          const Icon = menu.icon;

          return (
            <NavLink
              key={menu.path}
              to={menu.path}
              end={menu.path === "/"}
              className={({ isActive }) =>
                `flex h-16 flex-col items-center justify-center gap-1 rounded-lg border transition-colors ${
                  isActive
                    ? "border-primary bg-primary-light text-primary"
                    : "border-transparent text-text-secondary hover:bg-background hover:text-primary"
                }`
              }
            >
              <Icon size={23} strokeWidth={1.7} />

              <span className="text-xs font-medium">{menu.name}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
