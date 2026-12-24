const PERMISSIONS = {
  // Home / POS
  POS_VIEW: "pos.view",
  POS_CREATE_ORDER: "pos.create_order",
  POS_PAYMENT: "pos.payment",

  // Orders
  ORDERS_VIEW: "orders.view",
  ORDERS_PRINT: "orders.print",
  ORDERS_CANCEL: "orders.cancel",

  // Reports
  REPORTS_VIEW: "reports.view",
  REPORTS_EXPORT: "reports.export",

  // Stock
  STOCK_VIEW: "stock.view",
  STOCK_CREATE: "stock.create",
  STOCK_UPDATE: "stock.update",
  STOCK_TOGGLE: "stock.toggle",
  STOCK_ADJUST: "stock.adjust",

  // Categories
  CATEGORIES_VIEW: "categories.view",
  CATEGORIES_CREATE: "categories.create",
  CATEGORIES_UPDATE: "categories.update",
  CATEGORIES_MANAGE: "categories.manage",

  // Settings
  SETTINGS_VIEW: "settings.view",
  SETTINGS_UPDATE: "settings.update",

  // Users
  USERS_VIEW: "users.view",
  USERS_MANAGE: "users.manage",

  // Roles
  ROLES_VIEW: "roles.view",
  ROLES_MANAGE: "roles.manage",

  // Customer Display
  CUSTOMER_DISPLAY_OPEN: "customer_display.open",

  // Customer Storefront
  SHOP_VIEW: "shop.view",
  SHOP_CREATE_ORDER: "shop.create_order",
  SHOP_CHECKOUT: "shop.checkout",

  // Customer Orders
  ORDERS_VIEW_OWN: "orders.view_own",
};

const ALL_PERMISSIONS = Object.values(PERMISSIONS);

export { PERMISSIONS, ALL_PERMISSIONS };
