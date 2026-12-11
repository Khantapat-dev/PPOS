import { Warehouse } from "lucide-react";

import SettingSection from "./settingSection";

const InventorySettings = ({ value, onChange }) => {
  return (
    <SettingSection
      title="การตั้งค่า Stock"
      description="กำหนดเงื่อนไขการแจ้งเตือนสินค้า"
      icon={Warehouse}
    >
      <label className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4">
        <div>
          <p className="text-sm font-medium">แจ้งเตือนสินค้าใกล้หมด</p>

          <p className="mt-1 text-sm text-text-secondary">
            แสดงสถานะเมื่อจำนวนสินค้าคงเหลือ ต่ำกว่าหรือเท่ากับค่าที่กำหนด
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <input
            required
            type="number"
            min="0"
            step="1"
            value={value.lowStockThreshold}
            onChange={(e) =>
              onChange({
                ...value,
                lowStockThreshold: e.target.value,
              })
            }
            className="h-11 w-24 rounded-lg border border-border px-3 text-center outline-none focus:border-primary"
          />

          <span className="text-sm">ชิ้น</span>
        </div>
      </label>
    </SettingSection>
  );
};

export default InventorySettings;
