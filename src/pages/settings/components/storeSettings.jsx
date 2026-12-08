import { Store } from "lucide-react";

import SettingSection from "./settingSection";

const StoreSettings = ({ value, onChange }) => {
  const handleChange = (key, newValue) => {
    onChange({
      ...value,
      [key]: newValue,
    });
  };

  const inputClass =
    "h-11 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-primary";

  return (
    <SettingSection
      title="ข้อมูลร้านค้า"
      description="ข้อมูลสำหรับแสดงบนใบเสร็จ"
      icon={Store}
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <label className="space-y-2">
          <span className="text-sm font-medium">
            ชื่อร้านค้า *
          </span>

          <input
            required
            value={value.name}
            onChange={(e) =>
              handleChange("name", e.target.value)
            }
            className={inputClass}
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium">
            เบอร์โทรศัพท์
          </span>

          <input
            type="tel"
            value={value.phone}
            onChange={(e) =>
              handleChange("phone", e.target.value)
            }
            className={inputClass}
          />
        </label>

        <label className="space-y-2 md:col-span-2">
          <span className="text-sm font-medium">
            ที่อยู่ร้านค้า
          </span>

          <textarea
            rows={3}
            value={value.address}
            onChange={(e) =>
              handleChange("address", e.target.value)
            }
            className="w-full resize-none rounded-lg border border-border p-3 text-sm outline-none focus:border-primary"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium">
            เลขประจำตัวผู้เสียภาษี
          </span>

          <input
            value={value.taxId}
            onChange={(e) =>
              handleChange("taxId", e.target.value)
            }
            className={inputClass}
          />
        </label>
      </div>
    </SettingSection>
  );
};

export default StoreSettings;