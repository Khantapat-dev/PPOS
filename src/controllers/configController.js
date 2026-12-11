// import httpClient from "../components/axiosClient";

import { getDatabase, saveDatabase } from "../mocks/mockDatabase";

import { mergeSettings, validateSettings } from "../utils/settingUtils";

import { PERMISSIONS } from "../config/permission";

import {
  requireAnyPermission,
  requireAllPermissions,
} from "../utils/authorizationUtils";

const getSettings = async () => {
  try {
    // Real API
    /*
    const response = await httpClient.get(
      "/settings"
    );

    if (response.status === 200) {
      return response.data;
    }

    throw new Error("Cannot get settings");
    */

    // Mock API
    const database = getDatabase();

    requireAnyPermission(database, [
      PERMISSIONS.SETTINGS_VIEW,
      PERMISSIONS.POS_VIEW,
      PERMISSIONS.ORDERS_VIEW,
      PERMISSIONS.ORDERS_PRINT,
      PERMISSIONS.STOCK_VIEW,
    ]);

    return mergeSettings(database.settings);
  } catch (error) {
    console.error("getSettings error:", error);
    throw error;
  }
};

const updateSettings = async (body) => {
  try {
    // Real API
    /*
    const response = await httpClient.put(
      "/settings",
      body
    );

    if (response.status === 200) {
      return response.data;
    }

    throw new Error("Cannot update settings");
    */

    // Mock API
    const database = getDatabase();

    requireAllPermissions(database, [
      PERMISSIONS.SETTINGS_VIEW,
      PERMISSIONS.SETTINGS_UPDATE,
    ]);

    const settings = validateSettings(body);

    database.settings = settings;

    saveDatabase(database);

    return settings;
  } catch (error) {
    console.error("updateSettings error:", error);
    throw error;
  }
};

export { getSettings, updateSettings };
