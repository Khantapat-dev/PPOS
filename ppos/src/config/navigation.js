import {
  House,
  ReceiptText,
  ChartNoAxesCombined,
  Layers,
  Settings,
  UsersRound,
} from "lucide-react";

import { PERMISSIONS } from "./permission";
import { INTEGRATION } from "./integration";

const navigationMenus = [
  {
    name: "Home",
    path: "/",
    icon: House,
    permission: PERMISSIONS.POS_VIEW,
  },
  {
    name: "Orders",
    path: "/orders",
    icon: ReceiptText,
    permission: PERMISSIONS.ORDERS_VIEW,
  },
  {
    name: "Reports",
    path: "/reports",
    icon: ChartNoAxesCombined,
    permission: PERMISSIONS.REPORTS_VIEW,
  },
  {
    name: "Stock",
    path: "/stock",
    icon: Layers,
    permission: PERMISSIONS.STOCK_VIEW,
  },
  {
    name: "Users",
    path: "/users",
    icon: UsersRound,
    permission: PERMISSIONS.USERS_VIEW,
  },
  {
    name: "Settings",
    path: "/settings",
    icon: Settings,
    permission: PERMISSIONS.SETTINGS_VIEW,
  },
].filter((menu) => INTEGRATION.ENABLED_ROUTES.includes(menu.path));
export { navigationMenus };
