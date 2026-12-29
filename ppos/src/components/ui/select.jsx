import { useCallback, useId, useState } from "react";
import ReactSelect, { components } from "react-select";
import { Check } from "lucide-react";

const SelectOption = (props) => {
  return (
    <components.Option {...props}>
      <div className="flex items-center justify-between gap-3">
        <span className="min-w-0 truncate">{props.children}</span>

        {props.isSelected && (
          <Check size={16} className="shrink-0 text-primary" />
        )}
      </div>
    </components.Option>
  );
};

const Select = ({
  id,
  value,
  options = [],
  onChange,
  placeholder = "กรุณาเลือก",
  searchable = false,
  clearable = false,
  disabled = false,
  loading = false,
  required = false,
  className = "",
  ariaLabel,
}) => {
  const generatedId = useId();

  const [portalTarget, setPortalTarget] = useState(null);

  const containerRef = useCallback((node) => {
    if (node) {
      setPortalTarget(node.closest("dialog") ?? document.body);
    }
  }, []);

  const selectedOption =
    options.find((option) => option.value === value) ?? null;

  return (
    <div
      ref={containerRef}
      className={`min-w-0 ${className}`}
    >
      <ReactSelect
        instanceId={generatedId}
        inputId={id ?? generatedId}
        aria-label={ariaLabel}
        options={options}
        value={selectedOption}
        onChange={(option) => onChange(option?.value ?? "")}
        placeholder={placeholder}
        isSearchable={searchable}
        isClearable={clearable}
        isDisabled={disabled}
        isLoading={loading}
        required={required}
        unstyled
        menuPlacement="auto"
        menuPosition="fixed"
        menuPortalTarget={portalTarget}
        menuShouldScrollIntoView={false}
        maxMenuHeight={240}
        noOptionsMessage={() => "ไม่พบตัวเลือก"}
        loadingMessage={() => "กำลังโหลด..."}
        components={{
          Option: SelectOption,
          IndicatorSeparator: null,
        }}
        styles={{
          menuPortal: (base) => ({
            ...base,
            zIndex: 60,
          }),
        }}
        classNames={{
          control: ({ isFocused, isDisabled }) =>
            `h-11 rounded-lg border px-3 text-base transition-colors sm:text-sm ${
              isDisabled
                ? "border-border bg-gray-100 opacity-60"
                : isFocused
                  ? "border-primary bg-white ring-2 ring-primary/10"
                  : "border-border bg-white hover:border-primary"
            }`,

          valueContainer: () => "gap-1",

          placeholder: () => "text-text-secondary",

          singleValue: () => "text-text-primary",

          input: () => "text-text-primary",

          dropdownIndicator: () =>
            "pl-2 text-text-secondary",

          clearIndicator: () =>
            "px-1 text-text-secondary hover:text-danger",

          loadingIndicator: () =>
            "text-primary",

          menu: () =>
            "my-1 overflow-hidden rounded-xl border border-border bg-white shadow-lg",

          menuList: () => "space-y-1 p-1",

          option: ({ isSelected, isFocused, isDisabled }) =>
            `cursor-pointer rounded-lg px-3 py-2.5 text-sm transition-colors ${
              isDisabled
                ? "text-gray-400"
                : isSelected
                  ? "bg-primary-light font-medium text-primary"
                  : isFocused
                    ? "bg-background text-text-primary"
                    : "text-text-primary"
            }`,

          noOptionsMessage: () =>
            "px-4 py-5 text-sm text-text-secondary",

          loadingMessage: () =>
            "px-4 py-5 text-sm text-text-secondary",
        }}
      />
    </div>
  );
};

export default Select;