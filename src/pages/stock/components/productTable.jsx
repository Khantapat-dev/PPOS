import { Package, PackagePlus, Pencil, Power, ScanBarcode } from "lucide-react";

import StockStatus from "./stockStatus";

import { formatCurrency } from "../../../utils/formatCurrency";

const ProductTable = ({
  products,
  categories,
  onEdit,
  onAdjust,
  onToggleActive,
  isPending,
  lowStockThreshold = 5,
}) => {
  const columns = [
    "สินค้า",
    "หมวดหมู่",
    "ราคาขาย",
    "คงเหลือ",
    "สถานะ",
    "จัดการ",
  ];

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white">
      <table className="w-full whitespace-nowrap text-left text-sm">
        <thead className="border-b border-border bg-gray-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                className="px-4 py-4 font-medium text-text-secondary"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {products.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-text-secondary">
                  <Package
                    size={48}
                    strokeWidth={1.2}
                    className="text-gray-300"
                  />

                  <p>ไม่พบสินค้า</p>
                </div>
              </td>
            </tr>
          ) : (
            products.map((product) => {
              const category = categories.find(
                (item) => item.id === product.categoryId,
              );

              return (
                <tr
                  key={product.id}
                  className="border-b border-border last:border-b-0 hover:bg-gray-50"
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-background">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="size-full object-contain p-1"
                          />
                        ) : (
                          <Package size={24} className="text-gray-300" />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="font-medium">{product.name}</p>

                        <p className="text-xs text-text-secondary">
                          SKU: {product.sku || "-"}
                        </p>

                        {product.barcode && (
                          <div className="mt-1 flex items-center gap-1 text-xs text-text-secondary">
                            <ScanBarcode size={14} />

                            <span className="font-mono">{product.barcode}</span>
                          </div>
                        )}
                      </div>

                      <div>
                        <p className="font-medium">{product.name}</p>

                        <p className="max-w-48 truncate text-xs text-text-secondary">
                          {product.description}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4">{category?.name ?? "-"}</td>

                  <td className="px-4 py-4 font-medium">
                    {formatCurrency(product.price)} ฿
                  </td>

                  <td className="px-4 py-4">{product.stock}</td>

                  <td className="px-4 py-4">
                    <StockStatus
                      product={product}
                      lowStockThreshold={lowStockThreshold}
                    />
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => onAdjust(product)}
                        disabled={isPending}
                        title="ปรับ Stock"
                        aria-label="ปรับ Stock"
                        className="flex size-9 items-center justify-center rounded-lg border border-border hover:border-primary hover:text-primary"
                      >
                        <PackagePlus size={17} />
                      </button>

                      <button
                        onClick={() => onEdit(product)}
                        disabled={isPending}
                        title="แก้ไขสินค้า"
                        aria-label="แก้ไขสินค้า"
                        className="flex size-9 items-center justify-center rounded-lg border border-border hover:border-primary hover:text-primary"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => onToggleActive(product)}
                        disabled={isPending}
                        title={product.isActive ? "ปิดการขาย" : "เปิดการขาย"}
                        aria-label={
                          product.isActive ? "ปิดการขาย" : "เปิดการขาย"
                        }
                        className={`flex size-9 items-center justify-center rounded-lg border border-border ${
                          product.isActive ? "text-green-600" : "text-gray-400"
                        }`}
                      >
                        <Power size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;
