import { Trash2 } from "lucide-react";

import useCartStore from "../../../stores/cartStore";
import CartList from "./cartList";
import CartSummary from "./cartSummary";
import { showConfirm } from "../../../utils/alertUtils";

const CartPanel = ({ onSaveOrder, onPayment, showHeader = true }) => {
  const totalQuantity = useCartStore((state) => state.getTotalQuantity());

  const clearCart = useCartStore((state) => state.clearCart);

  const handleClearCart = async () => {
    const confirmed = await showConfirm(
      "ต้องการล้างรายการสินค้าทั้งหมดหรือไม่?",
      "ล้างตะกร้าสินค้า",
    );

    if (confirmed) {
      clearCart();
    }
  };

  return (
    <aside className="flex h-full min-h-0 w-full flex-col bg-white">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-3 md:py-4">
        <div className="flex items-center gap-2">
          {showHeader && (
            <h2 className="text-lg font-semibold">รายการสินค้า</h2>
          )}

          <span className="rounded-full bg-primary-light px-2 py-0.5 text-xs font-medium text-primary">
            {totalQuantity} ชิ้น
          </span>
        </div>

        <button
          type="button"
          disabled={totalQuantity === 0}
          onClick={handleClearCart}
          className="flex items-center gap-1 text-sm text-text-secondary hover:text-danger disabled:opacity-30"
        >
          <Trash2 size={16} />
          ล้างรายการ
        </button>
      </div>

      {/* Cart Items */}
      <CartList />

      {/* Summary */}
      <CartSummary onSaveOrder={onSaveOrder} onPayment={onPayment} />
    </aside>
  );
};

export default CartPanel;
