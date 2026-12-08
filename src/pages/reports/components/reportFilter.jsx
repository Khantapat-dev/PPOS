import {
  CalendarDays,
  FileSpreadsheet,
  FileText,
} from "lucide-react";

import { getDateKey } from "../../../utils/formatDate";

import {
  getDefaultReportFilters,
} from "../../../utils/reportUtils";

const ReportFilter = ({
  filters,
  onChange,
  onExportExcel,
  onExportPDF,
  disabled,
}) => {
  const today = getDateKey(new Date());

  const handleToday = () => {
    onChange({
      startDate: today,
      endDate: today,
    });
  };

  const handleThisMonth = () => {
    onChange(getDefaultReportFilters());
  };

  const inputClass =
    "h-10 rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-primary";

  const buttonClass =
    "flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-white px-4 text-sm font-medium hover:border-primary disabled:opacity-50";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <CalendarDays
          size={20}
          className="text-text-secondary"
        />

        <input
          type="date"
          aria-label="วันที่เริ่มต้น"
          value={filters.startDate}
          max={filters.endDate}
          onChange={(e) => {
            if (!e.target.value) return;

            onChange({
              ...filters,
              startDate: e.target.value,
            });
          }}
          className={inputClass}
        />

        <span className="text-text-secondary">
          -
        </span>

        <input
          type="date"
          aria-label="วันที่สิ้นสุด"
          value={filters.endDate}
          min={filters.startDate}
          max={today}
          onChange={(e) => {
            if (!e.target.value) return;

            onChange({
              ...filters,
              endDate: e.target.value,
            });
          }}
          className={inputClass}
        />

        <button
          onClick={handleToday}
          className={buttonClass}
        >
          วันนี้
        </button>

        <button
          onClick={handleThisMonth}
          className={buttonClass}
        >
          เดือนนี้
        </button>
      </div>

      <div className="flex gap-2">
        <button
          disabled={disabled}
          onClick={onExportExcel}
          className={`${buttonClass} text-green-600`}
        >
          <FileSpreadsheet size={18} />
          Excel
        </button>

        <button
          disabled={disabled}
          onClick={onExportPDF}
          className={`${buttonClass} text-primary`}
        >
          <FileText size={18} />
          PDF
        </button>
      </div>
    </div>
  );
};

export default ReportFilter;