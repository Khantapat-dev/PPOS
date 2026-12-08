import { useMemo, useState } from "react";

import { useProducts } from "../../hooks/useProducts";
import { useCategories } from "../../hooks/useCategories";

import ProductSearch from "./components/productSearch";
import CategoryFilter from "./components/categoryFilter";
import ProductGrid from "./components/productGrid";
import CartPanel from "./components/cartPanel";
import useCartStore from "../../stores/cartStore";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createOrder } from "../../controllers/orderController";
import PaymentModal from "./components/paymentModal";

const HomePage = () => {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const addToCart = useCartStore((state) => state.addToCart);

  const queryClient = useQueryClient();

  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const clearCart = useCartStore((state) => state.clearCart);

  const {
    data: products = [],
    isLoading: isLoadingProducts,
    isError: isErrorProducts,
    refetch: refetchProducts,
  } = useProducts();

  const {
    data: categories = [],
    isLoading: isLoadingCategories,
    isError: isErrorCategories,
    refetch: refetchCategories,
  } = useCategories();

  // Filter Products
  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch = [
        product.name,
        product.description,
        product.sku,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(keyword),
      );

      const matchesCategory =
        selectedCategory === "all" || product.categoryId === selectedCategory;

      return product.isActive && matchesSearch && matchesCategory;
    });
  }, [products, search, selectedCategory]);

  // Product Click
  const handleProductClick = (product) => {
    const success = addToCart(product);

    if (!success) {
      alert("จำนวนสินค้าไม่เพียงพอ");
    }
  };

  const isLoading = isLoadingProducts || isLoadingCategories;

  const isError = isErrorProducts || isErrorCategories;

  const handleRetry = () => {
    refetchProducts();
    refetchCategories();
  };

  const saveOrderMutation = useMutation({
    mutationFn: createOrder,

    onSuccess: (order) => {
      clearCart();

      queryClient.invalidateQueries({
        queryKey: ["orders"],
      });

      alert(`บันทึกรายการ ${order.orderNo} สำเร็จ`);
    },

    onError: (error) => {
      alert(error.message);
    },
  });

  const handleSaveOrder = () => {
    if (saveOrderMutation.isPending) return;

    const { items, discount } = useCartStore.getState();

    if (!items.length) return;

    const body = {
      items: items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),
      discount,
    };

    saveOrderMutation.mutate(body);
  };

  const handlePayment = () => {
    if (saveOrderMutation.isPending) return;

    const { items } = useCartStore.getState();

    if (!items.length) return;

    setIsPaymentOpen(true);
  };

  return (
    <div className="flex h-full min-h-0">
      {/* Product Section */}
      <section className="min-w-0 flex-1 overflow-y-auto p-4">
        <div className="flex flex-col gap-4">
          <ProductSearch value={search} onChange={setSearch} />

          <CategoryFilter
            categories={categories}
            selectedCategory={selectedCategory}
            onChange={setSelectedCategory}
          />

          {isLoading ? (
            <div className="py-20 text-center text-text-secondary">
              กำลังโหลดสินค้า...
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 py-20">
              <p className="text-danger">ไม่สามารถโหลดข้อมูลสินค้าได้</p>

              <button
                onClick={handleRetry}
                className="rounded-lg bg-primary px-5 py-2 text-white"
              >
                ลองใหม่
              </button>
            </div>
          ) : (
            <ProductGrid
              products={filteredProducts}
              onProductClick={handleProductClick}
            />
          )}
        </div>
      </section>

      {/* Cart Section */}
      <CartPanel onSaveOrder={handleSaveOrder} onPayment={handlePayment} />

      <PaymentModal
        open={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
      />
    </div>
  );
};

export default HomePage;
