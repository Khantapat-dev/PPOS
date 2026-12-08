import { Trash2 } from "lucide-react";

import useCartStore from "../../../stores/cartStore";
import CartList from "./cartList";
import CartSummary from "./cartSummary";

const CartPanel = ({ onSaveOrder, onPayment }) => {
  const totalQuantity = useCartStore(
    (state) => state.getTotalQuantity()
  );

  const clearCart = useCartStore(
    (state) => state.clearCart
  );

  const handleClearCart = () => {
    const confirmed = window.confirm(
      "ต้องการล้างรายการสินค้าทั้งหมดหรือไม่?"
    );

    if (confirmed) {
      clearCart();
    }
  };

  return (
    <aside className="flex h-full w-[32%] min-w-80 max-w-[440px] shrink-0 flex-col border-l border-border bg-white">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-4">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">
            รายการสินค้า
          </h2>

          <span className="rounded-full bg-primary-light px-2 py-0.5 text-xs font-medium text-primary">
            {totalQuantity}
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
      <CartSummary
        onSaveOrder={onSaveOrder}
        onPayment={onPayment}
      />
    </aside>
  );
};

export default CartPanel;