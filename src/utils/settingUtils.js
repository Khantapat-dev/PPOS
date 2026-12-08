import { mockSettings } from "../mocks/settings";

const mergeSettings = (settings = {}) => {
  return {
    store: {
      ...mockSettings.store,
      ...settings.store,
    },

    cashier: {
      ...mockSettings.cashier,
      ...settings.cashier,
    },

    inventory: {
      ...mockSettings.inventory,
      ...settings.inventory,
    },

    receipt: {
      ...mockSettings.receipt,
      ...settings.receipt,
    },
  };
};

const validateSettings = (body) => {
  const settings = mergeSettings(body);

  settings.store.name =
    settings.store.name.trim();

  settings.cashier.name =
    settings.cashier.name.trim();

  if (!settings.store.name) {
    throw new Error("กรุณาระบุชื่อร้านค้า");
  }

  if (!settings.cashier.name) {
    throw new Error("กรุณาระบุชื่อผู้ใช้งาน");
  }

  const threshold = Number(
    settings.inventory.lowStockThreshold,
  );

  if (
    settings.inventory.lowStockThreshold === "" ||
    !Number.isInteger(threshold) ||
    threshold < 0
  ) {
    throw new Error(
      "จำนวนแจ้งเตือนสินค้าใกล้หมดไม่ถูกต้อง",
    );
  }

  if (
    !["58", "80"].includes(
      settings.receipt.paperSize,
    )
  ) {
    throw new Error("ขนาดกระดาษไม่ถูกต้อง");
  }

  settings.inventory.lowStockThreshold =
    threshold;

  return settings;
};

export { mergeSettings, validateSettings };