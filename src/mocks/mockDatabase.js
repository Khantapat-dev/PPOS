import { mockProducts } from "./products";
import { mockSettings } from "./settings";
import { mockCategories } from "./categories";
import { mockUsers } from "./users";
import { mockRoles } from "./roles";

import { mergeSettings } from "../utils/settingUtils";

const DB_KEY = "ppos-database";

const initialDatabase = {
  products: mockProducts,
  categories: mockCategories,
  orders: [],
  stockMovements: [],
  settings: mockSettings,

  // RBAC
  users: mockUsers,
  roles: mockRoles,
};

const getDatabase = () => {
  const rawData = localStorage.getItem(DB_KEY);

  if (!rawData) {
    const database = structuredClone(initialDatabase);

    saveDatabase(database);

    return database;
  }

  const database = JSON.parse(rawData);

  database.categories ??= structuredClone(mockCategories);

  database.stockMovements ??= [];

  database.settings = mergeSettings(database.settings);

  // RBAC Migration
  const needsMigration =
    database.users == null ||
    database.roles == null;

  database.users ??= structuredClone(mockUsers);

  database.roles ??= structuredClone(mockRoles);

  if (needsMigration) {
    saveDatabase(database);
  }

  return database;
};

const saveDatabase = (database) => {
  localStorage.setItem(
    DB_KEY,
    JSON.stringify(database),
  );
};

const resetDatabase = () => {
  localStorage.removeItem(DB_KEY);
};

export {
  getDatabase,
  saveDatabase,
  resetDatabase,
};