import { Printer } from "lucide-react";

import SettingSection from "./settingSection";

const ReceiptSettings = ({
  value,
  onChange,
}) => {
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
    {
      key: "showTaxId",
      label: "แสดงเลขประจำตัวผู้เสียภาษี",
    },
  ];

  return (
    <SettingSection
      title="การตั้งค่าใบเสร็จ"
      description="กำหนดรูปแบบการพิมพ์ใบเสร็จ"
      icon={Printer}
    >
      <div className="space-y-4 md:space-y-5">
        <label className="block space-y-2">
          <span className="text-sm font-medium">
            ขนาดกระดาษ
          </span>

          <select
            value={value.paperSize}
            onChange={(e) =>
              handleChange(
                "paperSize",
                e.target.value,
              )
            }
            className="h-11 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-primary"
          >
            <option value="58">58 mm</option>
            <option value="80">80 mm</option>
          </select>
        </label>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {options.map((option) => (
            <label
              key={option.key}
              className="flex min-h-10 cursor-pointer items-center gap-3"
            >
              <input
                type="checkbox"
                checked={value[option.key]}
                onChange={(e) =>
                  handleChange(
                    option.key,
                    e.target.checked,
                  )
                }
                className="size-4 shrink-0 accent-primary"
              />

              <span className="text-sm">
                {option.label}
              </span>
            </label>
          ))}
        </div>

        <label className="block space-y-2">
          <span className="text-sm font-medium">
            ข้อความท้ายใบเสร็จ
          </span>

          <textarea
            rows={3}
            value={value.footer}
            onChange={(e) =>
              handleChange("footer", e.target.value)
            }
            className="w-full resize-none rounded-lg border border-border p-3 text-sm outline-none focus:border-primary"
          />
        </label>
      </div>
    </SettingSection>
  );
};

export default ReceiptSettings;