import { CalendarDays, FileSpreadsheet, FileText } from "lucide-react";

import DatePicker from "../../../components/ui/datePicker";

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

  const buttonClass =
    "flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-white px-3 text-sm font-medium transition-colors hover:border-primary disabled:opacity-50 md:px-4";

  return (
    <div className="flex min-w-0 flex-col gap-3 xl:flex-row xl:flex-wrap xl:items-end xl:justify-between">
      {/* Date & Quick Filters */}
      <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end">
        <CalendarDays
          size={20}
          className="mb-3 hidden shrink-0 text-text-secondary md:block"
        />

        {/* Date Range */}
        <div className="grid w-full min-w-0 grid-cols-1 gap-2 min-[400px]:grid-cols-2 sm:w-[360px]">
          {/* Start Date */}
          <div className="flex min-w-0 flex-col gap-1">
            <label
              htmlFor="report-start-date"
              className="text-xs text-text-secondary"
            >
              วันที่เริ่มต้น
            </label>

            <DatePicker
              id="report-start-date"
              value={filters.startDate}
              maxDate={filters.endDate}
              clearable={false}
              onChange={(value) => {
                if (!value) return;

                onChange({
                  ...filters,
                  startDate: value,
                });
              }}
            />
          </div>

          {/* End Date */}
          <div className="flex min-w-0 flex-col gap-1">
            <label
              htmlFor="report-end-date"
              className="text-xs text-text-secondary"
            >
              วันที่สิ้นสุด
            </label>

            <DatePicker
              id="report-end-date"
              value={filters.endDate}
              minDate={filters.startDate}
              maxDate={today}
              clearable={false}
              onChange={(value) => {
                if (!value) return;

                onChange({
                  ...filters,
                  endDate: value,
                });
              }}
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
