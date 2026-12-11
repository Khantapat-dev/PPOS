import { Search } from "lucide-react";

const StockFilter = ({
  filters,
  categories,
  onChange,
}) => {
  const handleChange = (key, value) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  const inputClass =
    "h-11 w-full min-w-0 rounded-lg border border-border bg-white px-3 text-sm outline-none focus:border-primary";

  return (
    <div className="grid grid-cols-2 gap-2 md:flex md:flex-wrap md:gap-3">
      {/* Search */}
      <div className="relative col-span-2 min-w-0 md:min-w-52 md:flex-1">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary"
        />

        <input
          value={filters.search}
          onChange={(e) =>
            handleChange("search", e.target.value)
          }
          placeholder="ค้นหาสินค้า / SKU / Barcode"
          aria-label="ค้นหาสินค้า"
          className={`${inputClass} pl-10`}
        />
      </div>

      {/* Category */}
      <select
        value={filters.categoryId}
        aria-label="หมวดหมู่"
        onChange={(e) =>
          handleChange("categoryId", e.target.value)
        }
        className={`${inputClass} md:w-auto`}
      >
        <option value="all">ทุกหมวดหมู่</option>

        {categories.map((category) => (
          <option
            key={category.id}
            value={category.id}
          >
            {category.name}
          </option>
        ))}
      </select>

      {/* Stock Status */}
      <select
        value={filters.status}
        aria-label="สถานะสินค้า"
        onChange={(e) =>
          handleChange("status", e.target.value)
        }
        className={`${inputClass} md:w-auto`}
      >
        <option value="all">ทุกสถานะ</option>
        <option value="IN_STOCK">พร้อมขาย</option>
        <option value="LOW_STOCK">ใกล้หมด</option>
        <option value="OUT_OF_STOCK">หมดสต็อก</option>
        <option value="INACTIVE">ปิดการขาย</option>
      </select>
    </div>
  );
};

export default StockFilter;