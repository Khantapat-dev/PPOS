import { Printer } from "lucide-react";

import SettingSection from "./settingSection";
import Select from "../../../components/ui/select";

const ReceiptSettings = ({ value, onChange }) => {
  const handleChange = (key, newValue) => {
    onChange({
      ...value,
      [key]: newValue,
    });
  };

  const options = [
    {
      key: "showCashier",
      label: "แสดงชื่อพนักงาน",
    },
    {
      key: "showStoreAddress",
      label: "แสดงที่อยู่ร้านค้า",
    },
    {
      key: "showStorePhone",
      label: "แสดงเบอร์โทรศัพท์",
    },
  ];

  return (
    <SettingSection
      title="การตั้งค่าใบเสร็จ"
      description="กำหนดรูปแบบการพิมพ์ใบเสร็จ"
      icon={Printer}
    >
      <div className="space-y-4 md:space-y-5">
        {/* Paper Size */}
        <div className="space-y-2">
          <label htmlFor="receipt-paper-size" className="text-sm font-medium">
            ขนาดกระดาษ
          </label>

          <Select
            id="receipt-paper-size"
            value={value.paperSize}
            options={[
              { value: "58mm", label: "58 mm" },
              { value: "80mm", label: "80 mm" },
            ]}
            onChange={(newValue) => handleChange("paperSize", newValue)}
          />
        </div>

        {/* Receipt Options */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {options.map((option) => (
            <label
              key={option.key}
              className="flex min-h-10 cursor-pointer items-center gap-3"
            >
              <input
                type="checkbox"
                checked={value[option.key]}
                onChange={(e) => handleChange(option.key, e.target.checked)}
                className="size-4 shrink-0 accent-primary"
              />

              <span className="text-sm">{option.label}</span>
            </label>
          ))}
        </div>

        {/* Receipt Footer */}
        <label className="block space-y-2">
          <span className="text-sm font-medium">ข้อความท้ายใบเสร็จ</span>

          <textarea
            rows={3}
            value={value.footer}
            onChange={(e) => handleChange("footer", e.target.value)}
            className="w-full resize-none rounded-lg border border-border p-3 text-base outline-none focus:border-primary sm:text-sm"
          />
        </label>
      </div>
    </SettingSection>
  );
};

export default ReceiptSettings;
