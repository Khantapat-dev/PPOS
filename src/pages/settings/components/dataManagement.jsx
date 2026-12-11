import { Database, Download } from "lucide-react";

import SettingSection from "./settingSection";
import usePermission from "../../../hooks/usePermission";
import { PERMISSIONS } from "../../../config/permission";

import { backupDatabase } from "../../../utils/backupUtils";

const DataManagement = () => {
  const { hasAllPermissions } = usePermission();

  const canBackup = hasAllPermissions([
    PERMISSIONS.SETTINGS_VIEW,
    PERMISSIONS.SETTINGS_BACKUP,
  ]);
  const handleBackup = () => {
    if (!canBackup) return;

    try {
      backupDatabase();
    } catch (error) {
      alert(error.message);
    }
  };
  if (!canBackup) return null;
  return (
    <SettingSection
      title="จัดการข้อมูล"
      description="สำรองข้อมูลภายในระบบ"
      icon={Database}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
        <div>
          <p className="text-sm font-medium">Backup Database</p>

          <p className="mt-1 text-sm text-text-secondary">
            ส่งออกข้อมูลทั้งหมดเป็นไฟล์ JSON
          </p>
        </div>

        <button
          type="button"
          onClick={handleBackup}
          className="flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm hover:border-primary hover:text-primary sm:w-auto"
        >
          <Download size={18} />
          สำรองข้อมูล
        </button>
      </div>
    </SettingSection>
  );
};

export default DataManagement;
