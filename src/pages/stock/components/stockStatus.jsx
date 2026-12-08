import {
  getStockStatus,
} from "../../../utils/stockUtils";

const config = {
  IN_STOCK: {
    label: "พร้อมขาย",
    className: "bg-green-50 text-green-600",
  },

  LOW_STOCK: {
    label: "ใกล้หมด",
    className: "bg-amber-50 text-amber-600",
  },

  OUT_OF_STOCK: {
    label: "หมดสต็อก",
    className: "bg-red-50 text-red-600",
  },

  INACTIVE: {
    label: "ปิดการขาย",
    className: "bg-gray-100 text-gray-500",
  },
};

const StockStatus = ({ product, lowStockThreshold = 5 }) => {
  const status = product.isActive
    ? getStockStatus(product.stock, lowStockThreshold)
    : "INACTIVE";

  const current = config[status];

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${current.className}`}
    >
      {current.label}
    </span>
  );
};

export default StockStatus;