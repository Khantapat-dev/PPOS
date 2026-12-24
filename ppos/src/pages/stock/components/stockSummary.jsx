import { Package, TriangleAlert, PackageX } from "lucide-react";

import SummaryCard from "../../reports/components/summaryCard";

// import { LOW_STOCK_THRESHOLD } from "../../../utils/stockUtils";

const StockSummary = ({ products = [], lowStockThreshold = 5 }) => {
  const activeProducts = products.filter((product) => product.isActive);

  const lowStock = activeProducts.filter(
    (product) => product.stock > 0 && product.stock <= lowStockThreshold,
  ).length;

  const outOfStock = activeProducts.filter(
    (product) => product.stock === 0,
  ).length;

  const cards = [
    {
      title: "สินค้าทั้งหมด",
      value: products.length,
      icon: Package,
    },
    {
      title: "สินค้าใกล้หมด",
      value: lowStock,
      icon: TriangleAlert,
      iconColor: "text-amber-600",
      iconBackground: "bg-amber-50",
    },
    {
      title: "สินค้าหมดสต็อก",
      value: outOfStock,
      icon: PackageX,
      iconColor: "text-red-600",
      iconBackground: "bg-red-50",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4">
      {cards.map((card) => (
        <SummaryCard key={card.title} {...card} />
      ))}
    </div>
  );
};

export default StockSummary;
