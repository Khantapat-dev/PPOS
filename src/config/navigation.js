import {
  House,
  ReceiptText,
  ChartNoAxesCombined,
  Layers,
  Settings,
} from "lucide-react";

export const navigationMenus = [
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