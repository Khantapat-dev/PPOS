import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const useCartStore = create(
  persist(
    (set, get) => ({
      // State
      items: [],
      discount: 0,
      checkoutRequestId: null,
      pendingCheckouts: {},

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
                    ...product,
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

      // Synchronize Cart with Latest Products
      syncCartProducts: (products) => {
        const { items, discount } = get();

        const productMap = new Map(
          products.map((product) => [product.id, product]),
        );

        const messages = [];
        const nextItems = [];

        for (const item of items) {
          const product = productMap.get(item.id);

          // สินค้าไม่พร้อมขาย
          if (!product || !product.isActive) {
            messages.push(`${item.name} ไม่พร้อมจำหน่ายแล้ว`);
            continue;
          }

          // สินค้าหมด
          if (product.stock <= 0) {
            messages.push(`${item.name} หมดสต็อก`);
            continue;
          }

          // ตรวจสอบราคา
          if (item.price !== product.price) {
            messages.push(
              `${item.name} เปลี่ยนราคาจาก ${item.price} เป็น ${product.price} บาท`,
            );
          }

          // ตรวจสอบจำนวน
          const quantity = Math.min(item.quantity, product.stock);

          if (quantity !== item.quantity) {
            messages.push(
              `${item.name} ปรับจำนวนจาก ${item.quantity} เหลือ ${quantity} ชิ้น`,
            );
          }

          nextItems.push({
            ...item,
            ...product,
            quantity,
          });
        }

        set({
          items: nextItems,
        });

        get().validateDiscount();

        if (get().discount !== discount) {
          messages.push("ส่วนลดถูกปรับตามยอดรวมล่าสุด");
        }

        return {
          changed: messages.length > 0,
          messages,
        };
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

      // Preserve Checkout Request
      beginCheckout: ({ merchantId, userId, mode, body }) => {
        if (!merchantId || !userId) {
          throw new Error("ไม่พบข้อมูลผู้ใช้งาน");
        }

        if (!["ORDER", "PAYMENT"].includes(mode)) {
          throw new Error("Checkout mode ไม่ถูกต้อง");
        }

        if (!body?.requestId) {
          throw new Error("ไม่พบ Request ID");
        }

        const key = `${merchantId}:${userId}`;

        const { pendingCheckouts } = get();

        if (pendingCheckouts[key]) {
          throw new Error(
            "มีรายการที่ยังไม่ได้ตรวจสอบผล กรุณาตรวจสอบรายการเดิมก่อน",
          );
        }

        const checkout = {
          merchantId,
          userId,
          mode,
          requestId: body.requestId,
          body: structuredClone(body),
          createdAt: new Date().toISOString(),
        };

        set({
          pendingCheckouts: {
            ...pendingCheckouts,
            [key]: checkout,
          },
        });

        return checkout;
      },

      // Get Unresolved Checkout
      getPendingCheckout: (merchantId, userId) => {
        if (!merchantId || !userId) return null;

        const key = `${merchantId}:${userId}`;

        return get().pendingCheckouts[key] ?? null;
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

      // Resolve Checkout
      resolveCheckout: ({ merchantId, userId, requestId }) => {
        const key = `${merchantId}:${userId}`;

        const { pendingCheckouts, checkoutRequestId } = get();

        const current = pendingCheckouts[key];

        if (!current || current.requestId !== requestId) {
          return false;
        }

        const next = { ...pendingCheckouts };

        delete next[key];

        set({
          pendingCheckouts: next,

          checkoutRequestId:
            checkoutRequestId === requestId ? null : checkoutRequestId,
        });

        return true;
      },
    }),
    {
      name: "ppos-cart-v2",

      storage: createJSONStorage(() => sessionStorage),

      partialize: (state) => ({
        items: state.items,
        discount: state.discount,
        checkoutRequestId: state.checkoutRequestId,
        pendingCheckouts: state.pendingCheckouts,
      }),
    },
  ),
);

export default useCartStore;
