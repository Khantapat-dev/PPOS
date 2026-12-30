import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";

import { createPortal } from "react-dom";

import ReactDatePicker, { registerLocale } from "react-datepicker";
import { format, parse, isValid } from "date-fns";
import { th } from "date-fns/locale";
import { CalendarDays } from "lucide-react";

import "react-datepicker/dist/react-datepicker.css";
import "./datePicker.css";

registerLocale("th", th);

const DATE_FORMAT = "yyyy-MM-dd";

const CalendarPortalContext = createContext(null);

const CalendarPortal = ({ children }) => {
  const target = useContext(CalendarPortalContext);

  return target ? createPortal(children, target) : children;
};

const parseDate = (value) => {
  if (!value) return null;

  const date = parse(value, DATE_FORMAT, new Date());

  if (!isValid(date) || format(date, DATE_FORMAT) !== value) {
    return null;
  }

  return date;
};

const DateInput = forwardRef(function DateInput(
  {
    id,
    value,
    placeholder,
    onClick,
    onKeyDown,
    onFocus,
    onBlur,
    disabled,
    className,
    reserveClearSpace,
  },
  ref,
) {
  return (
    <button
      ref={ref}
      id={id}
      type="button"
      disabled={disabled}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
      aria-haspopup="dialog"
      className={`flex h-11 w-full min-w-0 items-center gap-2 rounded-lg border border-border bg-white px-3 text-left text-sm outline-none transition-colors hover:border-primary focus:border-primary focus:ring-2 focus:ring-primary/10 disabled:bg-gray-100 disabled:opacity-60 ${
        reserveClearSpace ? "pr-10" : ""
      } ${className ?? ""}`}
    >
      <CalendarDays size={17} className="shrink-0 text-text-secondary" />

      <span
        className={`min-w-0 truncate ${
          value ? "text-text-primary" : "text-text-secondary"
        }`}
      >
        {value || placeholder}
      </span>
    </button>
  );
});

const DatePicker = ({
  id,
  value,
  onChange,
  minDate,
  maxDate,
  disabled = false,
  clearable = true,
  placeholder = "เลือกวันที่",
  className = "",
}) => {
  const pickerRef = useRef(null);

  const [portalTarget, setPortalTarget] = useState(null);

  const containerRef = useCallback((node) => {
    if (node) {
      setPortalTarget(node.closest("dialog") ?? document.body);
    }
  }, []);

  const selectedDate = parseDate(value);

  const todayValue = format(new Date(), DATE_FORMAT);

  const canSelectToday =
    (!minDate || todayValue >= minDate) && (!maxDate || todayValue <= maxDate);

  const handleChange = (date) => {
    onChange(date ? format(date, DATE_FORMAT) : "");
  };

  const handleClear = () => {
    onChange("");
    pickerRef.current?.setOpen(false);
  };

  const handleToday = () => {
    if (!canSelectToday) return;

    onChange(todayValue);
    pickerRef.current?.setOpen(false);
  };

  return (
    <CalendarPortalContext.Provider value={portalTarget}>
      <div
        ref={containerRef}
        className={`ppos-date-picker w-full min-w-0 ${className}`}
      >
        <ReactDatePicker
          ref={pickerRef}
          id={id}
          selected={selectedDate}
          onChange={handleChange}
          minDate={parseDate(minDate) ?? undefined}
          maxDate={parseDate(maxDate) ?? undefined}
          disabled={disabled}
          isClearable={clearable}
          placeholderText={placeholder}
          dateFormat="dd/MM/yyyy"
          locale="th"
          calendarStartDay={1}
          preventOpenOnFocus
          shouldCloseOnSelect
          showPopperArrow={false}
          popperPlacement="bottom-start"
          popperContainer={CalendarPortal}
          popperProps={{ strategy: "fixed" }}
          wrapperClassName="w-full min-w-0"
          popperClassName="ppos-date-picker-popper"
          calendarClassName="ppos-date-picker-calendar"
          clearButtonTitle="ล้างวันที่"
          ariaLabelClose="ล้างวันที่"
          customInput={
            <DateInput reserveClearSpace={clearable && Boolean(selectedDate)} />
          }
        >
          <div className="flex items-center justify-between border-t border-border px-3 py-2">
            {clearable && (
              <button
                type="button"
                onClick={handleClear}
                className="h-9 rounded-md px-3 text-sm font-medium text-danger hover:bg-red-50"
              >
                ล้างค่า
              </button>
            )}

            <button
              type="button"
              disabled={!canSelectToday}
              onClick={handleToday}
              className="ml-auto h-9 rounded-md px-3 text-sm font-medium text-primary hover:bg-primary-light disabled:opacity-40"
            >
              วันนี้
            </button>
          </div>
        </ReactDatePicker>
      </div>
    </CalendarPortalContext.Provider>
  );
};

export default DatePicker;
