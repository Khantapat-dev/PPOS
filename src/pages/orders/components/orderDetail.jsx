import { ReceiptText, X } from "lucide-react";

import OrderStatus from "./orderStatus";
import OrderActions from "./orderActions";
import OrderInformation from "./orderInformation";

import {
  formatCurrency,
} from "../../../utils/formatCurrency";

import {
  formatDateTime,
} from "../../../utils/formatDate";

const OrderDetail = ({
  order,
  onClose,
  onPayment,
  onCancel,
  onPrint,
  isPending,
}) => {
  if (!order) {
    return (
      <aside className="flex h-full w-[32%] min-w-80 max-w-[440px] shrink-0 flex-col items-center justify-center gap-3 border-l border-border bg-white px-5 text-text-secondary">
        <ReceiptText
          size={48}
          strokeWidth={1.2}
          className="text-gray-300"
        />

        <p className="text-sm">
          กรุณาเลือกรายการที่ต้องการดู
        </p>
      </aside>
    );
  }

  return (
    <aside className="flex h-full w-[32%] min-w-80 max-w-[440px] shrink-0 flex-col border-l border-border bg-white">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
        <h2 className="text-lg font-semibold">
          รายละเอียดรายการ
        </h2>

        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดรายละเอียด"
          className="text-text-secondary hover:text-primary"
        >
          <X size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        {/* Order Information */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">
              {order.orderNo}
            </h3>

            <OrderStatus status={order.status} />
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-text-secondary">
                วันที่สร้าง
              </span>

              <span>
                {formatDateTime(order.createdAt)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-text-secondary">
                พนักงาน
              </span>

              <span>{order.cashier}</span>
            </div>
          </div>
        </div>

        {/* Order Items */}
        <div className="mt-5 border-t border-border pt-4">
          <h3 className="mb-2 font-semibold">
            รายการสินค้า
          </h3>

          {order.items.map((item) => (
            <div
              key={item.productId}
              className="flex gap-3 border-b border-border py-4 last:border-b-0"
            >
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-background">
                {item.image && (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="size-full object-contain p-1"
                    onError={(e) => {
                      e.currentTarget.style.display =
                        "none";
                    }}
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">
                  {item.name}
                </p>

                <p className="mt-1 line-clamp-1 text-xs text-text-secondary">
                  {item.description}
                </p>

                <div className="mt-2 flex justify-between gap-2 text-sm">
                  <span className="text-text-secondary">
                    {formatCurrency(item.price)}
                    {" × "}
                    {item.quantity}
                  </span>

                  <span className="font-medium">
                    {formatCurrency(item.total)} ฿
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Payment Information */}
        {order.payment && (
          <div className="mt-5 space-y-3 rounded-lg bg-background p-4 text-sm">
            <h3 className="font-semibold">
              ข้อมูลการชำระเงิน
            </h3>

            <div className="flex justify-between">
              <span className="text-text-secondary">
                ช่องทาง
              </span>

              <span>
                {order.payment.method === "CASH"
                  ? "เงินสด"
                  : "QR Payment"}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-text-secondary">
                เวลาชำระเงิน
              </span>

              <span>
                {formatDateTime(order.paidAt)}
              </span>
            </div>

            {order.payment.method === "CASH" && (
              <>
                <div className="flex justify-between">
                  <span className="text-text-secondary">
                    รับเงิน
                  </span>

                  <span>
                    {formatCurrency(
                      order.payment.receivedAmount
                    )} ฿
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-text-secondary">
                    เงินทอน
                  </span>

                  <span className="font-medium text-green-600">
                    {formatCurrency(
                      order.payment.change
                    )} ฿
                  </span>
                </div>
              </>
            )}
          </div>
        )}

      </div>
      <OrderInformation order={order} />

      {/* Summary */}
      <div className="shrink-0 space-y-3 border-t border-border p-5">
        <div className="flex justify-between text-sm text-text-secondary">
          <span>ยอดรวม</span>

          <span>
            {formatCurrency(order.subtotal)} ฿
          </span>
        </div>

        <div className="flex justify-between text-sm text-text-secondary">
          <span>ส่วนลด</span>

          <span>
            {formatCurrency(order.discount)} ฿
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-dashed border-border pt-3">
          <span className="font-semibold">
            รวมทั้งหมด
          </span>

          <span className="text-2xl font-semibold text-primary">
            {formatCurrency(order.total)} ฿
          </span>
        </div>

        <OrderActions
          order={order}
          onPayment={onPayment}
          onCancel={onCancel}
          onPrint={onPrint}
          isPending={isPending}
        />
      </div>
    </aside>
  );
};

export default OrderDetail;