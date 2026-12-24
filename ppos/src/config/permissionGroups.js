const PERMISSION_LABELS = {
  PRODUCT_VIEW: "ดูสินค้า",
  PRODUCT_CREATE: "เพิ่มสินค้า",
  PRODUCT_UPDATE: "แก้ไขสินค้า",
  PRODUCT_TOGGLE: "เปิด / ปิดการขาย",
  PRODUCT_DELETE: "นำสินค้าออกจากการขาย",

  CATEGORY_VIEW: "ดูหมวดหมู่",
  CATEGORY_CREATE: "เพิ่มหมวดหมู่",
  CATEGORY_UPDATE: "แก้ไขหมวดหมู่",
  CATEGORY_DELETE: "ลบหมวดหมู่",

  INVENTORY_VIEW: "ดูคลังสินค้า",
  INVENTORY_ADJUST: "ปรับจำนวนสินค้า",

  ORDER_VIEW: "ดูรายการขาย",
  ORDER_CREATE: "สร้างรายการขาย",
  ORDER_CANCEL: "ยกเลิกรายการขาย",

  PAYMENT_VIEW: "ดูข้อมูลการชำระเงิน",
  PAYMENT_CREATE: "รับชำระเงิน",

  REPORT_VIEW: "ดูรายงาน",
  REPORT_EXPORT: "Export รายงาน",

  USER_VIEW: "ดูรายชื่อพนักงาน",
  ROLE_VIEW: "ดู Role",

  SETTINGS_VIEW: "ดูการตั้งค่า",
  SETTINGS_UPDATE: "แก้ไขการตั้งค่า",
};

const GROUP_LABELS = {
  PRODUCT: "สินค้า",
  CATEGORY: "หมวดหมู่",
  INVENTORY: "คลังสินค้า",
  ORDER: "รายการขาย",
  PAYMENT: "การชำระเงิน",
  REPORT: "รายงาน",
  USER: "พนักงาน",
  ROLE: "Role & Permission",
  SETTINGS: "การตั้งค่า",
};

const RESERVED_PERMISSIONS = [
  "*",
  "USER_CREATE",
  "USER_UPDATE",
  "USER_DELETE",
  "ROLE_CREATE",
  "ROLE_UPDATE",
  "ROLE_DELETE",
];

const groupPermissions = (permissions = []) => {
  const groups = {};

  permissions.forEach((permission) => {
    if (RESERVED_PERMISSIONS.includes(permission)) {
      return;
    }

    const prefix = permission.split("_")[0];

    const groupName = GROUP_LABELS[prefix] ?? "อื่น ๆ";

    if (!groups[groupName]) {
      groups[groupName] = [];
    }

    groups[groupName].push({
      key: permission,
      label: PERMISSION_LABELS[permission] ?? permission,
    });
  });

  return Object.entries(groups).map(([name, items]) => ({
    name,
    items,
  }));
};

export { groupPermissions };
