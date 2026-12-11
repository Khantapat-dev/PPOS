// import httpClient from "../components/axiosClient";
import { getDatabase, saveDatabase } from "../mocks/mockDatabase";
import { PERMISSIONS } from "../config/permission";

import {
  requireAnyPermission,
  requireAllPermissions,
} from "../utils/authorizationUtils";

const getCategory = async () => {
  try {
    // Real API
    /*
    const response = await httpClient.get("/categories");

    if (response.status === 200) {
      return response.data;
    } else {
      return [];
    }
    */

    // Mock API
    const database = getDatabase();

    requireAnyPermission(database, [
      PERMISSIONS.POS_VIEW,
      PERMISSIONS.STOCK_VIEW,
      PERMISSIONS.CATEGORIES_MANAGE,
    ]);

    return structuredClone(database.categories);
  } catch (error) {
    console.error("getCategory error:", error);
    throw error;
  }
};

const createCategory = async (body) => {
  try {
    // Real API
    /*
    const response = await httpClient.post(
      "/categories",
      body
    );

    if (response.status === 201) {
      return response.data;
    }

    throw new Error("Cannot create category");
    */

    const database = getDatabase();

    requireAllPermissions(database, [
      PERMISSIONS.STOCK_VIEW,
      PERMISSIONS.CATEGORIES_MANAGE,
    ]);

    const name = String(body.name ?? "").trim();

    if (!name) {
      throw new Error("กรุณาระบุชื่อหมวดหมู่");
    }

    const exists = database.categories.some(
      (category) => category.name.toLowerCase() === name.toLowerCase(),
    );

    if (exists) {
      throw new Error("มีหมวดหมู่นี้อยู่แล้ว");
    }

    const category = {
      id: crypto.randomUUID(),
      name,
      createdAt: new Date().toISOString(),
    };

    database.categories.push(category);

    saveDatabase(database);

    return category;
  } catch (error) {
    console.error("createCategory error:", error);
    throw error;
  }
};

const updateCategory = async (id, body) => {
  try {
    // Real API
    /*
    const response = await httpClient.put(
      `/categories/${id}`,
      body
    );

    if (response.status === 200) {
      return response.data;
    }

    throw new Error("Cannot update category");
    */

    const database = getDatabase();

    requireAllPermissions(database, [
      PERMISSIONS.STOCK_VIEW,
      PERMISSIONS.CATEGORIES_MANAGE,
    ]);

    const category = database.categories.find((item) => item.id === id);

    if (!category) {
      throw new Error("ไม่พบหมวดหมู่");
    }

    const name = String(body.name ?? "").trim();

    if (!name) {
      throw new Error("กรุณาระบุชื่อหมวดหมู่");
    }

    const exists = database.categories.some(
      (item) =>
        item.id !== id && item.name.toLowerCase() === name.toLowerCase(),
    );

    if (exists) {
      throw new Error("มีหมวดหมู่นี้อยู่แล้ว");
    }

    category.name = name;
    category.updatedAt = new Date().toISOString();

    saveDatabase(database);

    return category;
  } catch (error) {
    console.error("updateCategory error:", error);
    throw error;
  }
};

export { getCategory, createCategory, updateCategory };
