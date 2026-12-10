import { ReceiptText, StickyNote } from "lucide-react";

import OrderStatus from "./orderStatus";

import { formatCurrency } from "../../../utils/formatCurrency";

import { formatDateTime } from "../../../utils/formatDate";

const OrderTable = ({ orders = [], selectedOrderId, onSelect }) => {
  const columns = ["เลขที่รายการ", "วันที่", "จำนวน", "ยอดรวม", "สถานะ"];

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
          {orders.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-text-secondary">
                  <ReceiptText
                    size={48}
                    strokeWidth={1.2}
                    className="text-gray-300"
                  />

                  <p>ไม่พบรายการขาย</p>
                </div>
              </td>
            </tr>
          ) : (
            orders.map((order) => {
              const isSelected = selectedOrderId === order.id;

              const quantity = order.items.reduce(
                (sum, item) => sum + item.quantity,
                0,
              );

              return (
                <tr
                  key={order.id}
                  onClick={() => onSelect(order.id)}
                  className={`cursor-pointer border-b border-border transition-colors last:border-b-0 ${
                    isSelected ? "bg-primary-light" : "hover:bg-gray-50"
                  }`}
                >
                  <td className="px-4 py-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{order.orderNo}</span>

                        {order.note?.trim() && (
                          <span
                            title="รายการนี้มีหมายเหตุ"
                            className="shrink-0"
                          >
                            <StickyNote size={14} className="text-amber-500" />
                          </span>
                        )}
                      </div>

                      {order.customer?.name && (
                        <p
                          title={order.customer.name}
                          className="max-w-48 truncate text-xs text-text-secondary"
                        >
                          {order.customer.name}
                        </p>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-4 text-text-secondary">
                    {formatDateTime(order.createdAt)}
                  </td>

                  <td className="px-4 py-4">{quantity}</td>

                  <td className="px-4 py-4 font-medium">
                    {formatCurrency(order.total)} ฿
                  </td>

                  <td className="px-4 py-4">
                    <OrderStatus status={order.status} />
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

export default OrderTable;
