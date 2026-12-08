// import httpClient from "../components/axiosClient";

import {
  getDatabase,
  saveDatabase,
} from "../mocks/mockDatabase";

import {
  mergeSettings,
  validateSettings,
} from "../utils/settingUtils";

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