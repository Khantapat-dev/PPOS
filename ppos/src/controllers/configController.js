import httpClient from "../components/axiosClient";

const getSettings = async ({ signal } = {}) => {
  const response = await httpClient.get("/settings", {
    signal,
  });

  return response.data.data;
};

const updateSettings = async (body) => {
  try {
    const payload = {
      store: {
        name: body.store.name.trim(),
        phone: body.store.phone?.trim() || null,
        address: body.store.address?.trim() || null,
      },

      inventory: {
        lowStockThreshold: Number(body.inventory.lowStockThreshold),
      },

      receipt: {
        paperSize: body.receipt.paperSize,
        header: body.receipt.header ?? "",
        footer: body.receipt.footer ?? "",
        showCashier: body.receipt.showCashier ?? true,
        showStoreAddress: body.receipt.showStoreAddress ?? true,
        showStorePhone: body.receipt.showStorePhone ?? true,
      },
    };

    const response = await httpClient.patch("/settings", payload);

    return response.data.data;
  } catch (error) {
    console.error("updateSettings error:", error);
    throw error;
  }
};

export { getSettings, updateSettings };
