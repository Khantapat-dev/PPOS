import { Package } from "lucide-react";

import { formatCurrency } from "../../../utils/formatCurrency";

const BestSellingProducts = ({ products = [] }) => {
  const topProducts = products.slice(0, 5);

  const maxQuantity = topProducts[0]?.quantity || 1;

  return (
    <div className="min-w-0 rounded-xl border border-border bg-white p-5">
      <h2 className="text-lg font-semibold">สินค้าขายดี</h2>

      <p className="text-sm text-text-secondary">5 อันดับตามจำนวนที่ขายได้</p>

      {topProducts.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-text-secondary">
          <Package size={44} strokeWidth={1.2} className="text-gray-300" />

          <p className="text-sm">ยังไม่มีข้อมูลการขาย</p>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          {topProducts.map((product, index) => (
            <div key={product.productId} className="flex items-center gap-3">
              <span className="w-5 text-sm font-medium text-text-secondary">
                {index + 1}
              </span>

              <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-background">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="size-full object-contain p-1"
                  />
                ) : (
                  <Package size={24} className="text-gray-300" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p
                    title={product.name}
                    className="truncate text-xs font-medium md:text-sm"
                  >
                    {product.name}
                  </p>

                  <span className="shrink-0 text-sm font-semibold">
                    {product.quantity} ชิ้น
                  </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-primary-light">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{
                      width: `${(product.quantity / maxQuantity) * 100}%`,
                    }}
                  />
                </div>

                <p className="mt-1 text-xs text-text-secondary">
                  {formatCurrency(product.grossRevenue)} ฿ ก่อนหักส่วนลด
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BestSellingProducts;
