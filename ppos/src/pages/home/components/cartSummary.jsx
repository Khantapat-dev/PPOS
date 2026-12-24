import useCartStore from "../../../stores/cartStore";
import { formatCurrency } from "../../../utils/formatCurrency";
import usePermission from "../../../hooks/usePermission";
import { PERMISSIONS } from "../../../config/permission";
import { INTEGRATION } from "../../../config/integration";

const CartSummary = ({ onSaveOrder, onPayment }) => {
  const { hasPermission } = usePermission();

  const canCreateOrder = hasPermission(PERMISSIONS.POS_CREATE_ORDER);

  const canPayment = canCreateOrder && hasPermission(PERMISSIONS.POS_PAYMENT);
  const items = useCartStore((state) => state.items);

  const discount = useCartStore((state) => state.discount);

  const setDiscount = useCartStore((state) => state.setDiscount);

  const subtotal = useCartStore((state) => state.getSubtotal());

  const total = useCartStore((state) => state.getTotal());

  const isEmpty = items.length === 0;

  return (
    <div className="shrink-0 border-t border-border p-4">
      {/* Subtotal */}
      <div className="flex items-center justify-between text-sm text-text-secondary">
        <span>ยอดรวม</span>

        <span>{formatCurrency(subtotal)} ฿</span>
      </div>

      {/* Discount */}
      <div className="mt-2 flex items-center justify-between text-sm">
        <label htmlFor="cart-discount" className="text-text-secondary">
          ส่วนลด
        </label>

        <div className="flex items-center gap-2">
          <input
            id="cart-discount"
            type="number"
            min={0}
            max={subtotal}
            step={0.01}
            disabled={isEmpty || !canCreateOrder}
            value={discount}
            onChange={(e) => setDiscount(e.target.value)}
            className="h-8 w-24 rounded border border-border px-2 text-right outline-none focus:border-primary disabled:bg-gray-100"
          />

          <span className="text-text-secondary">฿</span>
        </div>
      </div>

      {/* Total */}
      <div className="mt-3 flex items-center justify-between border-t border-dashed border-border pt-3">
        <span className="font-semibold">รวมทั้งหมด</span>

        <span className="text-2xl font-semibold text-primary">
          {formatCurrency(total)} ฿
        </span>
      </div>

      {/* Action Buttons */}
      {canCreateOrder && (
        <div
          className={`mt-4 grid gap-3 ${
            canPayment ? "grid-cols-2" : "grid-cols-1"
          }`}
        >
          <button
            type="button"
            disabled={isEmpty || !INTEGRATION.ORDER_API}
            onClick={onSaveOrder}
            className="h-12 rounded-lg border border-primary font-medium text-primary transition hover:bg-primary-light disabled:border-gray-300 disabled:text-gray-400"
          >
            บันทึกรายการ
          </button>

          {canPayment && (
            <button
              type="button"
              disabled={isEmpty || !INTEGRATION.ORDER_API}
              onClick={onPayment}
              className="h-12 rounded-lg bg-primary font-medium text-white transition hover:bg-primary-hover disabled:bg-disabled"
            >
              ชำระเงิน
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default CartSummary;
