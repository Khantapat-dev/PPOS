const mockSettings = {
  store: {
    name: "PPOS Store",
    address: "",
    phone: "",
    taxId: "",
  },

  cashier: {
    name: "John Doe",
    role: "Cashier",
  },

  inventory: {
    lowStockThreshold: 5,
  },

  receipt: {
    paperSize: "80",
    footer: "ขอบคุณที่ใช้บริการ",
    showCashier: true,
    showStoreAddress: true,
    showStorePhone: true,
    showTaxId: false,
  },
};

export { mockSettings };