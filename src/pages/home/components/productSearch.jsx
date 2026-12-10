import { Search, X } from "lucide-react";

const ProductSearch = ({ value, onChange, onScan }) => {
  return (
    <div className="relative w-full max-w-md">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search"
        aria-label="ค้นหาสินค้า"
        autoComplete="false"
        onKeyDown={(e) => {
          if (e.key === "Enter" && value.trim()) {
            e.preventDefault();

            onScan?.(value);
          }
        }}
        className="h-12 w-full rounded-lg border border-primary bg-white px-4 pr-12 outline-none transition focus:ring-2 focus:ring-primary/20"
      />

      <div className="absolute inset-y-0 right-4 flex items-center text-text-secondary">
        {value ? (
          <button
            type="button"
            aria-label="ล้างการค้นหา"
            onClick={() => onChange("")}
          >
            <X size={18} />
          </button>
        ) : (
          <Search size={18} />
        )}
      </div>
    </div>
  );
};

export default ProductSearch;
