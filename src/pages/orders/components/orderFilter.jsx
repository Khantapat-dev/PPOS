import { Search, RotateCcw } from "lucide-react";

const OrderFilter = ({ filters, onChange }) => {
  const handleChange = (key, value) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  const handleReset = () => {
    onChange({
      search: "",
      startDate: "",
      endDate: "",
      status: "all",
    });
  };

  const inputClass =
    "h-10 min-w-0 rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-primary";

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative max-w-md">
        <input
          type="text"
          value={filters.search}
          onChange={(e) =>
            handleChange("search", e.target.value)
          }
          placeholder="ค้นหาเลขที่รายการ"
          aria-label="ค้นหาเลขที่รายการ"
          className="h-11 w-full rounded-lg border border-primary bg-white px-4 pr-10 outline-none"
        />

        <Search
          size={18}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary"
        />
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="start-date"
            className="text-xs text-text-secondary"
          >
            วันที่เริ่มต้น
          </label>

          <input
            id="start-date"
            type="date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(e) =>
              handleChange("startDate", e.target.value)
            }
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="end-date"
            className="text-xs text-text-secondary"
          >
            วันที่สิ้นสุด
          </label>

          <input
            id="end-date"
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(e) =>
              handleChange("endDate", e.target.value)
            }
            className={inputClass}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="order-status"
            className="text-xs text-text-secondary"
          >
            สถานะ
          </label>

          <select
            id="order-status"
            value={filters.status}
            onChange={(e) =>
              handleChange("status", e.target.value)
            }
            className={inputClass}
          >
            <option value="all">ทุกสถานะ</option>
            <option value="PENDING">รอชำระเงิน</option>
            <option value="PAID">สำเร็จ</option>
            <option value="CANCELLED">ยกเลิก</option>
          </select>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="flex size-10 items-center justify-center rounded-lg border border-border bg-white text-text-secondary hover:text-primary"
          aria-label="ล้างตัวกรอง"
          title="ล้างตัวกรอง"
        >
          <RotateCcw size={16} />
        </button>
      </div>
    </div>
  );
};

export default OrderFilter;