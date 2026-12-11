import { getDatabase } from "../mocks/mockDatabase";
import { getDateKey } from "./formatDate";
import { PERMISSIONS } from "../config/permission";
import { requireAllPermissions } from "./authorizationUtils";

const backupDatabase = () => {
  const database = getDatabase();

  requireAllPermissions(database, [
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_BACKUP,
  ]);

  const backup = {
    app: "PPOS",
    version: 1,
    exportedAt: new Date().toISOString(),
    data: database,
  };

  const blob = new Blob([JSON.stringify(backup, null, 2)], {
    type: "application/json",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = `PPOS-Backup-${getDateKey(new Date())}.json`;

  document.body.appendChild(link);

  link.click();
  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
};

export { backupDatabase };
