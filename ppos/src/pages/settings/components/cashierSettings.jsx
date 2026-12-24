import { UserRound } from "lucide-react";

import SettingSection from "./settingSection";

const CashierSettings = ({ value, onChange }) => {
  const inputClass =
    "h-11 w-full min-w-0 rounded-lg border border-border px-3 text-sm outline-none focus:border-primary";

  return (
    <SettingSection
      title="ข้อมูลผู้ใช้งาน"
      description="ข้อมูลผู้ดำเนินการขายสินค้า"
      icon={UserRound}
    >
      <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        <label className="space-y-2">
          <span className="text-sm font-medium">ชื่อผู้ใช้งาน *</span>

          <input
            required
            value={value.name}
            onChange={(e) =>
              onChange({
                ...value,
                name: e.target.value,
              })
            }
            className={inputClass}
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium">ตำแหน่ง</span>

          <input
            value={value.role}
            onChange={(e) =>
              onChange({
                ...value,
                role: e.target.value,
              })
            }
            className={inputClass}
          />
        </label>
      </div>
    </SettingSection>
  );
};

export default CashierSettings;
