import { Search } from "lucide-react";

import Select from "../../../components/ui/select";

const StockFilter = ({ filters, categories, onChange }) => {
  const handleChange = (key, value) => {
    onChange({
      ...filters,
      [key]: value,
    });
  };

  const categoryOptions = [
    { value: "all", label: "ทุกหมวดหมู่" },

    ...categories.map((category) => ({
      value: String(category.id),
      label: category.name,
    })),
  ];

  const statusOptions = [
    { value: "all", label: "ทุกสถานะ" },
    { value: "IN_STOCK", label: "พร้อมขาย" },
    { value: "LOW_STOCK", label: "ใกล้หมด" },
    { value: "OUT_OF_STOCK", label: "หมดสต็อก" },
    { value: "INACTIVE", label: "ปิดการขาย" },
  ];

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
          className="h-11 w-full min-w-0 rounded-lg border border-border bg-white pl-10 pr-3 text-base outline-none focus:border-primary sm:text-sm"
        />
      </div>

      {/* Category */}
      <Select
        searchable
        ariaLabel="หมวดหมู่"
        value={filters.categoryId}
        options={categoryOptions}
        onChange={(value) =>
          handleChange("categoryId", value)
        }
        className="w-full md:w-52"
      />

      {/* Stock Status */}
      <Select
        ariaLabel="สถานะสินค้า"
        value={filters.status}
        options={statusOptions}
        onChange={(value) =>
          handleChange("status", value)
        }
        className="w-full md:w-40"
      />
    </div>
  );
};

export default StockFilter;