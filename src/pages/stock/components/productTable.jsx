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
  canEdit = false,
  canAdjust = false,
  canToggle = false,
}) => {
  const showActions = canEdit || canAdjust || canToggle;

  const columns = [
    "สินค้า",
    "หมวดหมู่",
    "ราคาขาย",
    "คงเหลือ",
    "สถานะ",
    ...(showActions ? ["จัดการ"] : []),
  ];

  return (
    <div className="w-full min-w-0 overflow-x-auto rounded-xl border border-border bg-white">
      <table className="w-full min-w-[760px] whitespace-nowrap text-left text-xs md:text-sm">
        <thead className="border-b border-border bg-gray-50">
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-3 py-3 font-medium text-text-secondary md:px-4 md:py-4"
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
                  <td className="px-3 py-3 md:px-4 md:py-4">
                    <div className="flex min-w-0 items-center gap-2 md:gap-3">
                      {/* Product Image */}
                      <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-background md:size-14">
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

                      {/* Product Information */}
                      <div className="min-w-0 space-y-1">
                        <p
                          title={product.name}
                          className="max-w-40 truncate font-medium md:max-w-56"
                        >
                          {product.name}
                        </p>

                        <p
                          title={product.description}
                          className="max-w-40 truncate text-xs text-text-secondary md:max-w-56"
                        >
                          {product.description}
                        </p>

                        <p className="text-xs text-text-secondary">
                          SKU: {product.sku || "-"}
                        </p>

                        {product.barcode && (
                          <div className="flex min-w-0 items-center gap-1 text-xs text-text-secondary">
                            <ScanBarcode size={14} className="shrink-0" />

                            <span
                              title={product.barcode}
                              className="max-w-36 truncate font-mono md:max-w-56"
                            >
                              {product.barcode}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-3 md:px-4 md:py-4">
                    {category?.name ?? "-"}
                  </td>

                  <td className="px-3 py-3 md:px-4 md:py-4 font-medium">
                    {formatCurrency(product.price)} ฿
                  </td>

                  <td className="px-3 py-3 md:px-4 md:py-4">{product.stock}</td>
                  <td className="px-3 py-3 md:px-4 md:py-4">
                    <StockStatus
                      product={product}
                      lowStockThreshold={lowStockThreshold}
                    />
                  </td>

                  {showActions && (
                    <td className="px-3 py-3 md:px-4 md:py-4">
                      <div className="flex items-center gap-1.5 md:gap-2">
                        {/* Adjust Stock */}
                        {canAdjust && (
                          <button
                            type="button"
                            onClick={() => onAdjust(product)}
                            disabled={isPending}
                            title="ปรับ Stock"
                            aria-label="ปรับ Stock"
                            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border hover:border-primary hover:text-primary disabled:opacity-50"
                          >
                            <PackagePlus size={17} />
                          </button>
                        )}

                        {/* Edit Product */}
                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => onEdit(product)}
                            disabled={isPending}
                            title="แก้ไขสินค้า"
                            aria-label="แก้ไขสินค้า"
                            className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border hover:border-primary hover:text-primary disabled:opacity-50"
                          >
                            <Pencil size={17} />
                          </button>
                        )}

                        {/* Toggle Active */}
                        {canToggle && (
                          <button
                            type="button"
                            onClick={() => onToggleActive(product)}
                            disabled={isPending}
                            title={
                              product.isActive ? "ปิดการขาย" : "เปิดการขาย"
                            }
                            aria-label={
                              product.isActive ? "ปิดการขาย" : "เปิดการขาย"
                            }
                            className={`flex size-9 shrink-0 items-center justify-center rounded-lg border border-border disabled:opacity-50 ${
                              product.isActive
                                ? "text-green-600"
                                : "text-gray-400"
                            }`}
                          >
                            <Power size={17} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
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
