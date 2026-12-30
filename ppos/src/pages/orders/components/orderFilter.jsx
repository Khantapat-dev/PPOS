import { Search, RotateCcw } from "lucide-react";

import Select from "../../../components/ui/select";
import DatePicker from "../../../components/ui/datePicker";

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

  return (
    <div className="relative w-full min-w-0 space-y-3 md:max-w-md">
      {/* Search */}
      <div className="relative min-w-0">
        <input
          type="text"
          value={filters.search}
          onChange={(e) => handleChange("search", e.target.value)}
          placeholder="ค้นหาเลขที่รายการ / ลูกค้า"
          aria-label="ค้นหาเลขที่รายการหรือลูกค้า"
          className="h-11 w-full min-w-0 rounded-lg border border-primary bg-white px-4 pr-10 text-base outline-none sm:text-sm"
        />

        <Search
          size={18}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary"
        />
      </div>

      {/* Filters */}
      <div className="grid min-w-0 grid-cols-1 items-end gap-2 min-[400px]:grid-cols-2">
        {/* Start Date */}
        <div className="flex w-full min-w-0 flex-col gap-1">
          <label htmlFor="start-date" className="text-xs text-text-secondary">
            วันที่เริ่มต้น
          </label>

          <DatePicker
            id="start-date"
            value={filters.startDate}
            maxDate={filters.endDate}
            onChange={(value) => handleChange("startDate", value)}
            placeholder="เลือกวันที่"
          />
        </div>

        {/* End Date */}
        <div className="flex w-full min-w-0 flex-col gap-1">
          <label htmlFor="end-date" className="text-xs text-text-secondary">
            วันที่สิ้นสุด
          </label>

          <DatePicker
            id="end-date"
            value={filters.endDate}
            minDate={filters.startDate}
            onChange={(value) => handleChange("endDate", value)}
            placeholder="เลือกวันที่"
          />
        </div>

        {/* Status & Reset */}
        <div className="flex min-w-0 items-end gap-2 min-[400px]:col-span-2">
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
            className="flex size-11 shrink-0 touch-manipulation items-center justify-center rounded-lg border border-border bg-white text-text-secondary hover:text-primary active:bg-background"
            aria-label="ล้างตัวกรอง"
            title="ล้างตัวกรอง"
          >
            <RotateCcw size={18} className="pointer-events-none" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderFilter;
