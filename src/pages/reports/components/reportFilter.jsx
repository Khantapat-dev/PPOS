import { CalendarDays, FileSpreadsheet, FileText } from "lucide-react";

import { getDateKey } from "../../../utils/formatDate";
import { getDefaultReportFilters } from "../../../utils/reportUtils";

const ReportFilter = ({
  filters,
  onChange,
  onExportExcel,
  onExportPDF,
  disabled,
  canExportReport = false,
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
    "h-10 w-full min-w-0 rounded-lg border border-border bg-white px-2 text-xs outline-none focus:border-primary md:px-3 md:text-sm";

  const buttonClass =
    "flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-white px-3 text-sm font-medium transition-colors hover:border-primary disabled:opacity-50 md:px-4";

  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:flex-wrap xl:items-end xl:justify-between">
      {/* Date & Quick Filters */}
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end">
        <CalendarDays
          size={20}
          className="mb-2.5 hidden shrink-0 text-text-secondary md:block"
        />

        {/* Date Range */}
        <div className="grid min-w-0 grid-cols-2 gap-2 sm:flex">
          <div className="flex min-w-0 flex-col gap-1">
            <label
              htmlFor="report-start-date"
              className="text-xs text-text-secondary"
            >
              วันที่เริ่มต้น
            </label>

            <input
              id="report-start-date"
              type="date"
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
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <label
              htmlFor="report-end-date"
              className="text-xs text-text-secondary"
            >
              วันที่สิ้นสุด
            </label>

            <input
              id="report-end-date"
              type="date"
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
          </div>
        </div>

        {/* Quick Filters */}
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <button type="button" onClick={handleToday} className={buttonClass}>
            วันนี้
          </button>

          <button
            type="button"
            onClick={handleThisMonth}
            className={buttonClass}
          >
            เดือนนี้
          </button>
        </div>
      </div>

      {/* Export Buttons */}
      {canExportReport && (
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <button
            type="button"
            disabled={disabled}
            onClick={onExportExcel}
            className={`${buttonClass} text-green-600`}
          >
            <FileSpreadsheet size={18} className="shrink-0" />
            Excel
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={onExportPDF}
            className={`${buttonClass} text-primary`}
          >
            <FileText size={18} className="shrink-0" />
            PDF
          </button>
        </div>
      )}
    </div>
  );
};

export default ReportFilter;
