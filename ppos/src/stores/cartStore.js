import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const useCartStore = create(
  persist(
    (set, get) => ({
      // State
      items: [],
      discount: 0,
      checkoutRequestId: null,

      // Add Product
      addToCart: (product) => {
        const { items } = get();

        if (!product.isActive || product.stock <= 0) {
          return false;
        }

        const existingItem = items.find((item) => item.id === product.id);

        if (existingItem) {
          if (existingItem.quantity >= product.stock) {
            return false;
          }

          set({
            items: items.map((item) =>
              item.id === product.id
                ? {
                    ...item,
                    stock: product.stock,
                    quantity: item.quantity + 1,
                  }
                : item,
            ),
          });
        } else {
          set({
            items: [
              ...items,
              {
                ...product,
                quantity: 1,
              },
            ],
          });
        }

        return true;
      },

      // Increase Quantity
      increaseQuantity: (productId) => {
        const { items } = get();

        const item = items.find((item) => item.id === productId);

        if (!item || item.quantity >= item.stock) {
          return false;
        }

        set({
          items: items.map((item) =>
            item.id === productId
              ? {
                  ...item,
                  quantity: item.quantity + 1,
                }
              : item,
          ),
        });

        return true;
      },

      // Decrease Quantity
      decreaseQuantity: (productId) => {
        const { items } = get();

        const item = items.find((item) => item.id === productId);

        if (!item) return;

        if (item.quantity === 1) {
          get().removeFromCart(productId);
          return;
        }

        set({
          items: items.map((item) =>
            item.id === productId
              ? {
                  ...item,
                  quantity: item.quantity - 1,
                }
              : item,
          ),
        });

        get().validateDiscount();
      },

      // Remove Product
      removeFromCart: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== productId),
        }));

        get().validateDiscount();
      },

      // Set Discount
      setDiscount: (amount) => {
        const subtotal = get().getSubtotal();
        const value = Number(amount);

        const validDiscount = Number.isFinite(value)
          ? Math.min(Math.max(0, Math.round(value * 100) / 100), subtotal)
          : 0;

        set({
          discount: validDiscount,
        });
      },

      // Validate Discount
      validateDiscount: () => {
        const { discount, getSubtotal } = get();

        if (discount > getSubtotal()) {
          set({
            discount: getSubtotal(),
          });
        }
      },

      // Clear Cart
      clearCart: () => {
        set({
          items: [],
          discount: 0,
          checkoutRequestId: null,
        });
      },

      // Calculations
      getSubtotal: () => {
        const subtotalInSatang = get().items.reduce(
          (total, item) => total + Math.round(item.price * 100) * item.quantity,
          0,
        );

        return subtotalInSatang / 100;
      },

      getTotal: () => {
        const subtotal = get().getSubtotal();
        const discount = get().discount;

        return (
          Math.max(0, Math.round(subtotal * 100) - Math.round(discount * 100)) /
          100
        );
      },

      getTotalQuantity: () => {
        return get().items.reduce((total, item) => total + item.quantity, 0);
      },

      getCheckoutRequestId: () => {
        const existing = get().checkoutRequestId;

        if (existing) {
          return existing;
        }

        const requestId = crypto.randomUUID();

        set({
          checkoutRequestId: requestId,
        });

        return requestId;
      },
    }),
    {
      name: "ppos-cart-v2",

      storage: createJSONStorage(() => sessionStorage),

      partialize: (state) => ({
        items: state.items,
        discount: state.discount,
        checkoutRequestId: state.checkoutRequestId,
      }),
    },
  ),
);

export default useCartStore;
