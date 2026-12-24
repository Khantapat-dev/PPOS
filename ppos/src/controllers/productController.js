import httpClient from "../components/axiosClient";
import useAuthStore from "../stores/authStore";

// Fetch all pages for existing client-side filters
const getAllPages = async (url, params = {}, signal) => {
  const limit = 500;
  let offset = 0;

  const items = [];

  const sessionId = useAuthStore.getState().userSession?.id;

  while (true) {
    if (useAuthStore.getState().userSession?.id !== sessionId) {
      throw new Error("Session เปลี่ยนแปลง");
    }

    const response = await httpClient.get(url, {
      params: {
        ...params,
        limit,
        offset,
      },
      signal,
    });

    const rows = response.data.data;

    items.push(...rows);

    if (rows.length < limit) {
      return items;
    }

    offset += limit;
  }
};

// Convert numeric input values
const toNumber = (value) => {
  if (
    value == null ||
    String(value).trim() === "" ||
    !Number.isFinite(Number(value))
  ) {
    throw new Error("ข้อมูลตัวเลขไม่ถูกต้อง");
  }

  return Number(value);
};

const normalizeProduct = (body) => {
  const data = { ...body };

  if (Object.hasOwn(data, "price")) {
    data.price = toNumber(data.price);
  }

  if (Object.hasOwn(data, "stock")) {
    data.stock = toNumber(data.stock);
  }

  return data;
};

// Get Products
const getProduct = async (filters = {}, options = {}) => {
  const params = {
    includeInactive: filters.includeInactive ?? false,
  };

  if (filters.search?.trim()) {
    params.search = filters.search.trim();
  }

  if (filters.categoryId && filters.categoryId !== "all") {
    params.categoryId = filters.categoryId;
  }

  return getAllPages("/products", params, options.signal);
};

// Create Product
const createProduct = async (body) => {
  const response = await httpClient.post("/products", normalizeProduct(body));

  return response.data.data;
};

// Update Product
const updateProduct = async (id, body) => {
  const response = await httpClient.patch(
    `/products/${id}`,
    normalizeProduct(body),
  );

  return response.data.data;
};

// Soft Delete Product
const deleteProduct = async (id) => {
  await httpClient.delete(`/products/${id}`);

  return true;
};

// Adjust Stock
const adjustStock = async (body) => {
  const response = await httpClient.post("/inventory/adjust", {
    productId: body.productId,
    type: body.type,
    quantity: toNumber(body.quantity),
    reason: body.reason.trim(),
  });

  return response.data.data;
};

// Stock Movements
const getStockMovement = async (filters = {}) => {
  const rows = await getAllPages("/inventory/movements", {
    productId: filters.productId || undefined,
  });

  return filters.type
    ? rows.filter((item) => item.type === filters.type)
    : rows;
};

// Best Selling Products
const getBestSellingProduct = async (filters = {}) => {
  const response = await httpClient.get("/reports/sales", {
    params: {
      startDate: filters.startDate || undefined,
      endDate: filters.endDate || undefined,
    },
  });

  return response.data.data.topProducts.map((product) => ({
    ...product,
    grossRevenue: product.revenue,
    image: product.image ?? "",
  }));
};

// Barcode Lookup
const getProductByBarcode = async (barcode) => {
  const code = String(barcode ?? "").trim();

  if (!code) return null;

  const products = await getProduct({
    search: code,
  });

  return (
    products.find((product) => product.isActive && product.barcode === code) ??
    null
  );
};

export {
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  adjustStock,
  getStockMovement,
  getBestSellingProduct,
  getProductByBarcode,
};
