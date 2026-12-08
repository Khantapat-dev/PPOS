import { ShoppingCart } from "lucide-react";

import useCartStore from "../../../stores/cartStore";
import CartItem from "./cartItem";

const CartList = () => {
  const items = useCartStore((state) => state.items);

  if (items.length === 0) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-5 text-text-secondary">
        <ShoppingCart
          size={48}
          strokeWidth={1.2}
          className="text-gray-300"
        />

        <p className="text-sm">
          ยังไม่มีรายการสินค้าที่เลือก
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4">
      {items.map((item) => (
        <CartItem
          key={item.id}
          item={item}
        />
      ))}
    </div>
  );
};

export default CartList;