import { Search, RotateCcw } from "lucide-react";
import Select from "../../../components/ui/select";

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
    "h-11 w-full min-w-0 rounded-lg border border-border bg-white px-2 text-sm outline-none focus:border-primary md:px-3";

  return (
    <div className="relative w-full md:max-w-md">
      {/* Search */}
      <div className="relative max-w-md">
        <input
          type="text"
          value={filters.search}
          onChange={(e) => handleChange("search", e.target.value)}
          placeholder="ค้นหาเลขที่รายการ / ลูกค้า"
          aria-label="ค้นหาเลขที่รายการหรือลูกค้า"
          className="h-11 w-full rounded-lg border border-primary bg-white px-4 pr-10 outline-none"
        />

        <Search
          size={18}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary"
        />
      </div>

      {/* Filters */}
      <div className="grid grid-cols-2 items-end gap-2 sm:flex sm:flex-wrap sm:gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="start-date" className="text-xs text-text-secondary">
            วันที่เริ่มต้น
          </label>

          <input
            id="start-date"
            type="date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(e) => handleChange("startDate", e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-1">
          <label htmlFor="end-date" className="text-xs text-text-secondary">
            วันที่สิ้นสุด
          </label>

          <input
            id="end-date"
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(e) => handleChange("endDate", e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="col-span-2 flex min-w-0 items-end gap-2 sm:gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <label
              htmlFor="order-status"
              className="text-xs text-text-secondary"
            >
              สถานะ
            </label>

            <Select
              id="order-status"
              value={filters.status}
              options={[
                { value: "all", label: "ทุกสถานะ" },
                { value: "PENDING", label: "รอชำระเงิน" },
                { value: "PAID", label: "สำเร็จ" },
                { value: "CANCELLED", label: "ยกเลิก" },
              ]}
              onChange={(value) => handleChange("status", value)}
            />
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-text-secondary hover:text-primary"
            aria-label="ล้างตัวกรอง"
            title="ล้างตัวกรอง"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderFilter;
