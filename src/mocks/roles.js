import { PERMISSIONS } from "../config/permission";

const mockRoles = [
  {
    id: 1,
    code: "ADMIN",
    name: "Administrator",
    description: "ผู้ดูแลระบบ สามารถเข้าถึงทุกฟังก์ชัน",
    permissions: ["*"],
    isSystem: true,
    isActive: true,
  },
  {
    id: 2,
    code: "CASHIER",
    name: "Cashier",
    description: "พนักงานขายและรับชำระเงิน",
    permissions: [
      PERMISSIONS.POS_VIEW,
      PERMISSIONS.POS_CREATE_ORDER,
      PERMISSIONS.POS_PAYMENT,
      PERMISSIONS.ORDERS_VIEW,
      PERMISSIONS.ORDERS_PRINT,
      PERMISSIONS.STOCK_VIEW,
      PERMISSIONS.CUSTOMER_DISPLAY_OPEN,
    ],
    isSystem: true,
    isActive: true,
  },
  {
    id: 3,
    code: "CUSTOMER",
    name: "Customer",
    description: "ลูกค้าที่สั่งซื้อสินค้าออนไลน์",
    permissions: [
      PERMISSIONS.SHOP_VIEW,
      PERMISSIONS.SHOP_CREATE_ORDER,
      PERMISSIONS.SHOP_CHECKOUT,
      PERMISSIONS.ORDERS_VIEW_OWN,
    ],
    isSystem: true,
    isActive: true,
  },
];

export { mockRoles };
