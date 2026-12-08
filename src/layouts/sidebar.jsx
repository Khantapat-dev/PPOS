import { NavLink } from "react-router-dom";
import {
  House,
  ReceiptText,
  ChartNoAxesCombined,
  Layers,
  Settings,
} from "lucide-react";

const menus = [
  {
    name: "Home",
    path: "/",
    icon: House,
  },
  {
    name: "Orders",
    path: "/orders",
    icon: ReceiptText,
  },
  {
    name: "Reports",
    path: "/reports",
    icon: ChartNoAxesCombined,
  },
  {
    name: "Stock",
    path: "/stock",
    icon: Layers,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

const Sidebar = () => {
  return (
    <aside className="w-20 shrink-0 border-r border-border bg-white">
      <nav className="flex flex-col gap-2 p-2 pt-4">
        {menus.map((menu) => {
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

              <span className="text-xs font-medium">
                {menu.name}
              </span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;