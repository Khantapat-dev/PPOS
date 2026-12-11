// import httpClient from "../components/axiosClient";
import { getDatabase, saveDatabase } from "../mocks/mockDatabase";
import { getPaidOrders, sumMoney } from "../utils/reportUtils";
import {
  validateProduct,
  generateSKU,
  validateProductCodes,
} from "../utils/productUtils";
import { createStockMovement, STOCK_MOVEMENT_TYPE } from "../utils/stockUtils";
import { PERMISSIONS } from "../config/permission";

import {
  requireAnyPermission,
  requirePermission,
  requireAllPermissions,
} from "../utils/authorizationUtils";

const getProduct = async (filter = {}) => {
  try {
    // Real API
    /*
    const response = await httpClient.get("/products");

    if (response.status === 200) {
      return response.data;
    }

    return [];
    */

    // Mock API
    const database = getDatabase();

    if (filter.includeInactive) {
      requirePermission(database, PERMISSIONS.STOCK_VIEW);
    } else {
      requireAnyPermission(database, [
        PERMISSIONS.POS_VIEW,
        PERMISSIONS.STOCK_VIEW,
      ]);
    }

    return database.products.filter((product) =>
      filter.includeInactive ? true : product.isActive !== false,
    );
  } catch (error) {
    console.error("getProduct error:", error);
    throw error;
  }
};

const createProduct = async (body) => {
  try {
    // Real API
    /*
    const response = await httpClient.post(
      "/products",
      body
    );

    if (response.status === 201) {
      return response.data;
    }

    throw new Error("Cannot create product");
    */

    // Mock API
    const database = getDatabase();
    requireAllPermissions(database, [
      PERMISSIONS.STOCK_VIEW,
      PERMISSIONS.STOCK_CREATE,
    ]);

    const productCodes = validateProductCodes(
      {
        sku: body.sku?.trim() || generateSKU(database.products),
        barcode: body.barcode,
      },
      database.products,
    );

    const productData = validateProduct(body, database.categories);

    const stock = Number(body.stock ?? 0);

    if (!Number.isInteger(stock) || stock < 0) {
      throw new Error("จำนวนสินค้าไม่ถูกต้อง");
    }

    const product = {
      id: crypto.randomUUID(),

      ...productData,

      ...productCodes,

      stock,

      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    database.products.push(product);

    if (stock > 0) {
      database.stockMovements.push(
        createStockMovement({
          product,
          type: STOCK_MOVEMENT_TYPE.INITIAL,
          beforeStock: 0,
          afterStock: stock,
          reason: "จำนวนสินค้าเริ่มต้น",
        }),
      );
    }

    saveDatabase(database);

    return product;
  } catch (error) {
    console.error("createProduct error:", error);
    throw error;
  }
};

const updateProduct = async (id, body) => {
  try {
    // Real API
    /*
    const response = await httpClient.put(
      `/products/${id}`,
      body,
    );

    if (response.status === 200) {
      return response.data;
    }

    return null;
    */

    // Mock API
    const database = getDatabase();

    requirePermission(database, PERMISSIONS.STOCK_VIEW);

    const index = database.products.findIndex((product) => product.id === id);

    if (index === -1) {
      throw new Error("ไม่พบสินค้า");
    }

    const currentProduct = database.products[index];

    const editableFields = [
      "name",
      "description",
      "categoryId",
      "price",
      "image",
      "sku",
      "barcode",
    ];

    const allowedFields = [...editableFields, "isActive"];

    const fields = Object.keys(body);

    const hasInvalidField = fields.some(
      (field) => !allowedFields.includes(field),
    );

    if (hasInvalidField) {
      throw new Error("มีข้อมูลสินค้าที่ไม่สามารถแก้ไขได้");
    }

    const isUpdatingDetails = editableFields.some((field) =>
      Object.hasOwn(body, field),
    );

    const isChangingStatus =
      Object.hasOwn(body, "isActive") &&
      body.isActive !== currentProduct.isActive;

    if (isUpdatingDetails) {
      requirePermission(database, PERMISSIONS.STOCK_UPDATE);
    }

    if (isChangingStatus) {
      requirePermission(database, PERMISSIONS.STOCK_TOGGLE);
    }

    if (!isUpdatingDetails && !isChangingStatus) {
      return currentProduct;
    }

    const productData = validateProduct(
      {
        ...currentProduct,
        ...body,
      },
      database.categories,
    );

    // 4. Validate SKU & Barcode
    const productCodes = validateProductCodes(
      {
        sku:
          String(body.sku ?? currentProduct.sku ?? "").trim() ||
          generateSKU(database.products),

        barcode: body.barcode ?? currentProduct.barcode ?? "",
      },
      database.products,
      currentProduct.id,
    );

    // 5. Update Product
    const updatedProduct = {
      ...currentProduct,
      ...productData,
      ...productCodes,
      updatedAt: new Date().toISOString(),
    };

    database.products[index] = updatedProduct;

    saveDatabase(database);

    return updatedProduct;
  } catch (error) {
    console.error("updateProduct error:", error);

    throw error;
  }
};

const deleteProduct = async (id) => {
  try {
    // Real API
    /*
    const response = await httpClient.delete(
      `/products/${id}`
    );

    if (
      response.status === 200 ||
      response.status === 204
    ) {
      return true;
    }

    throw new Error("Cannot delete product");
    */

    // Mock API - Soft Delete
    const database = getDatabase();

    requireAllPermissions(database, [
      PERMISSIONS.STOCK_VIEW,
      PERMISSIONS.STOCK_TOGGLE,
    ]);

    await updateProduct(id, {
      isActive: false,
    });

    return true;
  } catch (error) {
    console.error("deleteProduct error:", error);
    throw error;
  }
};

const adjustStock = async (body) => {
  try {
    // Real API
    /*
    const response = await httpClient.post(
      "/stock/adjustments",
      body
    );

    if (response.status === 201) {
      return response.data;
    }

    throw new Error("Cannot adjust stock");
    */

    // Mock API
    const { productId, type, reason } = body;

    const quantity = Number(body.quantity);

    if (
      body.quantity === "" ||
      body.quantity == null ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      throw new Error("จำนวนสินค้าไม่ถูกต้อง");
    }

    if (!String(reason ?? "").trim()) {
      throw new Error("กรุณาระบุเหตุผล");
    }

    const database = getDatabase();

    const { user } = requireAllPermissions(database, [
      PERMISSIONS.STOCK_VIEW,
      PERMISSIONS.STOCK_ADJUST,
    ]);

    const product = database.products.find((item) => item.id === productId);

    if (!product) {
      throw new Error("ไม่พบสินค้า");
    }

    const beforeStock = product.stock;

    let afterStock = beforeStock;

    switch (type) {
      case STOCK_MOVEMENT_TYPE.IN:
        afterStock += quantity;
        break;

      case STOCK_MOVEMENT_TYPE.OUT:
        afterStock -= quantity;
        break;

      case STOCK_MOVEMENT_TYPE.ADJUSTMENT:
        afterStock = quantity;
        break;

      default:
        throw new Error("ประเภทการปรับ Stock ไม่ถูกต้อง");
    }

    if (afterStock < 0) {
      throw new Error("จำนวนสินค้าในคลังไม่เพียงพอ");
    }

    if (afterStock === beforeStock) {
      throw new Error("จำนวน Stock ไม่มีการเปลี่ยนแปลง");
    }

    const movement = createStockMovement({
      product,
      type,
      beforeStock,
      afterStock,
      reason: reason.trim(),
    });
    movement.createdById = user.id;
    movement.createdBy = user.name;

    product.stock = afterStock;
    product.updatedAt = new Date().toISOString();

    database.stockMovements.push(movement);

    saveDatabase(database);

    return {
      product,
      movement,
    };
  } catch (error) {
    console.error("adjustStock error:", error);
    throw error;
  }
};

const getStockMovement = async (filters = {}) => {
  try {
    // Real API
    /*
    const response = await httpClient.get(
      "/stock/movements",
      {
        params: filters,
      }
    );

    if (response.status === 200) {
      return response.data;
    }

    return [];
    */

    // Mock API
    const database = getDatabase();

    requirePermission(database, PERMISSIONS.STOCK_VIEW);

    return database.stockMovements
      .filter((movement) => {
        return (
          (!filters.productId || movement.productId === filters.productId) &&
          (!filters.type || movement.type === filters.type)
        );
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } catch (error) {
    console.error("getStockMovement error:", error);
    throw error;
  }
};

const getBestSellingProduct = async (filters = {}) => {
  try {
    // Real API
    /*
    const response = await httpClient.get(
      "/reports/best-selling-products",
      {
        params: filters,
      }
    );

    if (response.status === 200) {
      return response.data;
    }

    return [];
    */

    // Mock API
    const database = getDatabase();

    requirePermission(database, PERMISSIONS.REPORTS_VIEW);

    const orders = getPaidOrders(database.orders, filters);

    const productMap = new Map();

    orders.forEach((order) => {
      order.items.forEach((item) => {
        const current = productMap.get(item.productId) ?? {
          productId: item.productId,
          name: item.name,
          image: item.image,
          quantity: 0,
          grossRevenue: 0,
        };

        current.quantity += item.quantity;

        current.grossRevenue = sumMoney([current.grossRevenue, item.total]);

        productMap.set(item.productId, current);
      });
    });

    return [...productMap.values()].sort(
      (a, b) => b.quantity - a.quantity || b.grossRevenue - a.grossRevenue,
    );
  } catch (error) {
    console.error("getBestSellingProduct error:", error);

    throw error;
  }
};

const getProductByBarcode = async (barcode) => {
  try {
    // Real API
    /*
    const response = await httpClient.get(
      "/products/barcode",
      {
        params: { barcode },
      },
    );

    if (response.status === 200) {
      return response.data;
    }

    return null;
    */

    // Mock API
    const database = getDatabase();

    requireAnyPermission(database, [
      PERMISSIONS.POS_VIEW,
      PERMISSIONS.STOCK_VIEW,
    ]);

    const code = String(barcode ?? "").trim();

    if (!code) return null;

    return (
      database.products.find(
        (product) =>
          product.isActive && String(product.barcode ?? "").trim() === code,
      ) ?? null
    );
  } catch (error) {
    console.error("getProductByBarcode error:", error);

    throw error;
  }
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
