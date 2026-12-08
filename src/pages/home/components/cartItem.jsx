import { Minus, Plus, Trash2, Package } from "lucide-react";
import { useState } from "react";

import useCartStore from "../../../stores/cartStore";
import { formatCurrency } from "../../../utils/formatCurrency";

const CartItem = ({ item }) => {
  const [imageError, setImageError] = useState(false);

  const increaseQuantity = useCartStore(
    (state) => state.increaseQuantity
  );

  const decreaseQuantity = useCartStore(
    (state) => state.decreaseQuantity
  );

  const removeFromCart = useCartStore(
    (state) => state.removeFromCart
  );

  const isMaxQuantity = item.quantity >= item.stock;

  return (
    <div className="flex gap-3 border-b border-border py-4">
      {/* Product Image */}
      <div className="flex size-20 shrink-0 items-center justify-center rounded-lg border border-border bg-white">
        {!imageError && item.image ? (
          <img
            src={item.image}
            alt={item.name}
            onError={() => setImageError(true)}
            className="size-full rounded-lg object-contain p-1"
          />
        ) : (
          <Package
            size={28}
            className="text-gray-300"
          />
        )}
      </div>

      {/* Product Information */}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-sm font-semibold">
            {item.name}
          </h3>

          <button
            type="button"
            aria-label={`ลบ ${item.name}`}
            onClick={() => removeFromCart(item.id)}
            className="shrink-0 text-text-secondary hover:text-danger"
          >
            <Trash2 size={16} />
          </button>
        </div>

        <p className="mt-1 line-clamp-1 text-xs text-text-secondary">
          {item.description}
        </p>

        <div className="mt-2 flex items-center justify-between gap-2">
          {/* Price */}
          <p className="text-sm font-semibold text-primary">
            {formatCurrency(item.price * item.quantity)} ฿
          </p>

          {/* Quantity Control */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="ลดจำนวนสินค้า"
              onClick={() => decreaseQuantity(item.id)}
              className="flex size-7 items-center justify-center rounded bg-gray-100 text-text-secondary hover:bg-gray-200"
            >
              <Minus size={14} />
            </button>

            <span className="min-w-5 text-center text-sm font-medium">
              {item.quantity}
            </span>

            <button
              type="button"
              aria-label="เพิ่มจำนวนสินค้า"
              disabled={isMaxQuantity}
              onClick={() => increaseQuantity(item.id)}
              className="flex size-7 items-center justify-center rounded bg-primary text-white hover:bg-primary-hover disabled:opacity-40"
            >
              <Plus size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartItem;