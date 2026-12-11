import {
  House,
  ReceiptText,
  ChartNoAxesCombined,
  Layers,
  Settings,
} from "lucide-react";

import { PERMISSIONS } from "./permission";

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
    name: "Settings",
    path: "/settings",
    icon: Settings,
    permission: PERMISSIONS.SETTINGS_VIEW,
  },
];

export { navigationMenus };