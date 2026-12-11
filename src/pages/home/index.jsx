import { useMemo, useState, useCallback, useEffect } from "react";

import { X, ShoppingCart } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useProducts } from "../../hooks/useProducts";
import { useCategories } from "../../hooks/useCategories";
import useBarcodeScanner from "../../hooks/useBarcodeScanner";

import useCartStore from "../../stores/cartStore";
import { createOrder } from "../../controllers/orderController";

import ProductSearch from "./components/productSearch";
import CategoryFilter from "./components/categoryFilter";
import ProductGrid from "./components/productGrid";
import CartPanel from "./components/cartPanel";
import PaymentModal from "./components/paymentModal";
import SaveOrderModal from "./components/saveOrderModal";
import useMediaQuery from "../../hooks/useMediaQuery";

import BottomSheet from "../../components/ui/bottomSheet";
import FloatingButton from "../../components/ui/floatingButton";

import usePermission from "../../hooks/usePermission";
import { PERMISSIONS } from "../../config/permission";

const EMPTY_ARRAY = [];

const HomePage = () => {
  const { hasPermission } = usePermission();

  const canCreateOrder = hasPermission(PERMISSIONS.POS_CREATE_ORDER);

  const canPayment = canCreateOrder && hasPermission(PERMISSIONS.POS_PAYMENT);
  const queryClient = useQueryClient();

  // State
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isSaveOrderOpen, setIsSaveOrderOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);
  const [scanFeedback, setScanFeedback] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const isDesktop = useMediaQuery("(min-width: 1024px)");

  // Cart Store
  const addToCart = useCartStore((state) => state.addToCart);

  const clearCart = useCartStore((state) => state.clearCart);

  const totalQuantity = useCartStore((state) => state.getTotalQuantity());

  // Queries
  const {
    data: productsData,
    isLoading: isLoadingProducts,
    isError: isErrorProducts,
    refetch: refetchProducts,
  } = useProducts();

  const {
    data: categoriesData,
    isLoading: isLoadingCategories,
    isError: isErrorCategories,
    refetch: refetchCategories,
  } = useCategories();

  const products = productsData ?? EMPTY_ARRAY;
  const categories = categoriesData ?? EMPTY_ARRAY;

  const isLoading = isLoadingProducts || isLoadingCategories;
  const isError = isErrorProducts || isErrorCategories;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleResize = (event) => {
      if (event.matches) {
        setIsCartOpen(false);
      }
    };

    mediaQuery.addEventListener("change", handleResize);

    return () => {
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, []);

  // Save Order Mutation
  const saveOrderMutation = useMutation({
    mutationFn: createOrder,

    onSuccess: async (order) => {
      clearCart();

      setIsSaveOrderOpen(false);

      await queryClient.invalidateQueries({
        queryKey: ["orders"],
      });

      alert(`บันทึกรายการ ${order.orderNo} สำเร็จ`);
    },
  });

  // Scanner Status
  const isScannerEnabled =
    !isPaymentOpen &&
    !isSaveOrderOpen &&
    !saveOrderMutation.isPending &&
    !isLoading &&
    !isError &&
    canCreateOrder;

  // Barcode Lookup
  const barcodeMap = useMemo(() => {
    const map = new Map();

    products.forEach((product) => {
      const barcode = String(product.barcode ?? "").trim();

      if (product.isActive && barcode) {
        map.set(barcode, product);
      }
    });

    return map;
  }, [products]);

  // Barcode Scan
  const handleBarcodeScan = useCallback(
    (value) => {
      if (!isScannerEnabled) return false;

      const barcode = String(value ?? "").trim();

      if (!barcode) return false;

      const product = barcodeMap.get(barcode);

      // Clear search for the next scan
      setSearch("");

      if (!product) {
        setScanFeedback({
          type: "error",
          message: `ไม่พบสินค้า: ${barcode}`,
        });

        return false;
      }

      const success = addToCart(product);

      if (!success) {
        setScanFeedback({
          type: "error",
          message: `สินค้า ${product.name} มีจำนวนไม่เพียงพอ`,
        });

        return false;
      }

      setScanFeedback({
        type: "success",
        message: `เพิ่ม ${product.name} ลงตะกร้าแล้ว`,
      });

      return true;
    },
    [barcodeMap, addToCart, isScannerEnabled],
  );

  // Automatic Barcode Scanner
  useBarcodeScanner({
    onScan: handleBarcodeScan,
    enabled: isScannerEnabled,
  });

  // Clear Scan Feedback
  useEffect(() => {
    if (!scanFeedback) return;

    const timeout = setTimeout(() => {
      setScanFeedback(null);
    }, 2000);

    return () => clearTimeout(timeout);
  }, [scanFeedback]);

  // Filter Products
  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch = [
        product.name,
        product.description,
        product.sku,
        product.barcode,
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
    if (!canCreateOrder) return;
    const success = addToCart(product);

    if (!success) {
      setScanFeedback({
        type: "error",
        message: "จำนวนสินค้าไม่เพียงพอ",
      });
    }
  };

  // Retry Queries
  const handleRetry = () => {
    refetchProducts();
    refetchCategories();
  };

  // Open Save Order Modal
  const handleSaveOrder = () => {
    if (!canCreateOrder) return;
    if (saveOrderMutation.isPending) return;

    const { items } = useCartStore.getState();

    if (!items.length) return;

    saveOrderMutation.reset();

    setIsCartOpen(false);
    setIsSaveOrderOpen(true);
  };

  // Open Payment Modal
  const handlePayment = () => {
    if (!canPayment) return;
    if (saveOrderMutation.isPending) return;

    const { items } = useCartStore.getState();

    if (!items.length) return;

    setIsCartOpen(false);
    setIsPaymentOpen(true);
  };

  // Confirm Save Order
  const handleConfirmSaveOrder = (orderInformation) => {
    if (!canCreateOrder) return;

    if (saveOrderMutation.isPending) return;

    const { items, discount } = useCartStore.getState();

    if (!items.length) return;

    const body = {
      items: items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
      })),

      discount,

      ...orderInformation,
    };

    saveOrderMutation.mutate(body);
  };

  // Close Save Order Modal
  const handleCloseSaveOrder = () => {
    if (saveOrderMutation.isPending) return;

    setIsSaveOrderOpen(false);

    saveOrderMutation.reset();
  };

  return (
    <div className="flex h-full min-h-0">
      {/* Product Section */}
      <section className="min-w-0 flex-1 overflow-y-auto p-3 pb-24 md:p-4 md:pb-24 lg:pb-4">
        <div className="flex flex-col gap-4">
          <ProductSearch
            value={search}
            onChange={setSearch}
            onScan={canCreateOrder ? handleBarcodeScan : undefined}
          />

          {/* Scan Feedback */}
          {scanFeedback && (
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-lg px-4 py-3 text-sm ${
                scanFeedback.type === "success"
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              <span>{scanFeedback.message}</span>

              <button
                type="button"
                aria-label="ปิดข้อความ"
                onClick={() => setScanFeedback(null)}
              >
                <X size={16} />
              </button>
            </div>
          )}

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
                type="button"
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
              canAddToCart={canCreateOrder}
            />
          )}
        </div>
      </section>

      {/* Desktop Cart */}
      {canCreateOrder && isDesktop && (
        <div className="h-full w-[32%] min-w-80 max-w-[440px] shrink-0 border-l border-border">
          <CartPanel onSaveOrder={handleSaveOrder} onPayment={handlePayment} />
        </div>
      )}

      {/* Mobile & Tablet Cart */}
      {canCreateOrder && !isDesktop && (
        <>
          <FloatingButton
            icon={ShoppingCart}
            count={totalQuantity}
            label={`เปิดตะกร้าสินค้า ${totalQuantity} ชิ้น`}
            onClick={() => setIsCartOpen(true)}
          />

          <BottomSheet
            open={isCartOpen}
            title="รายการสินค้า"
            onClose={() => setIsCartOpen(false)}
          >
            <div className="h-[70dvh]">
              <CartPanel
                showHeader={false}
                onSaveOrder={handleSaveOrder}
                onPayment={handlePayment}
              />
            </div>
          </BottomSheet>
        </>
      )}

      {/* Mobile / Tablet Cart */}
      {!isDesktop && (
        <>
          <FloatingButton
            icon={ShoppingCart}
            count={totalQuantity}
            label={`เปิดตะกร้าสินค้า ${totalQuantity} ชิ้น`}
            onClick={() => setIsCartOpen(true)}
          />

          <BottomSheet
            open={isCartOpen}
            title="รายการสินค้า"
            onClose={() => setIsCartOpen(false)}
          >
            <div className="h-[70dvh]">
              <CartPanel
                showHeader={false}
                onSaveOrder={handleSaveOrder}
                onPayment={handlePayment}
              />
            </div>
          </BottomSheet>
        </>
      )}

      {canPayment && (
        <PaymentModal
          open={isPaymentOpen}
          onClose={() => setIsPaymentOpen(false)}
        />
      )}

      {canCreateOrder && isSaveOrderOpen && (
        <SaveOrderModal
          onClose={handleCloseSaveOrder}
          onSubmit={handleConfirmSaveOrder}
          isPending={saveOrderMutation.isPending}
          error={saveOrderMutation.error}
        />
      )}
    </div>
  );
};

export default HomePage;
