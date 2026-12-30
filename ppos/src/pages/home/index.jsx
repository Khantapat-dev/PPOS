import { useMemo, useState, useCallback, useEffect, useRef } from "react";

import { X, ShoppingCart } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useProducts } from "../../hooks/useProducts";
import { useCategories } from "../../hooks/useCategories";
import useBarcodeScanner from "../../hooks/useBarcodeScanner";
import useMediaQuery from "../../hooks/useMediaQuery";
import usePermission from "../../hooks/usePermission";

import {
  showToast,
  showWarning,
  showError,
  showConfirm,
} from "../../utils/alertUtils";
import useCartStore from "../../stores/cartStore";

import {
  createOrder,
  getOrderByRequestId,
  abandonCheckout,
} from "../../controllers/orderController";

import ProductSearch from "./components/productSearch";
import CategoryFilter from "./components/categoryFilter";
import ProductGrid from "./components/productGrid";
import CartPanel from "./components/cartPanel";
import PaymentModal from "./components/paymentModal";
import SaveOrderModal from "./components/saveOrderModal";

import BottomSheet from "../../components/ui/bottomSheet";
import FloatingButton from "../../components/ui/floatingButton";

import { PERMISSIONS } from "../../config/permission";
import { INTEGRATION } from "../../config/integration";
import useAuth from "../../hooks/useAuth";
import useAuthStore from "../../stores/authStore";

const EMPTY_ARRAY = [];

const HomePage = () => {
  const { hasPermission } = usePermission();
  const { merchant, user } = useAuth();

  const pendingCheckout = useCartStore((state) =>
    state.getPendingCheckout(merchant?.id, user?.id),
  );
  const checkingCartRef = useRef(false);
  const submittingSaveRef = useRef(false);
  const [isAbandoning, setIsAbandoning] = useState(false);

  const [recoveredPaidOrder, setRecoveredPaidOrder] = useState(null);

  const abandoningRef = useRef(false);

  const canCreateOrder = hasPermission(PERMISSIONS.POS_CREATE_ORDER);

  const canPayment =
    INTEGRATION.ORDER_API &&
    canCreateOrder &&
    hasPermission(PERMISSIONS.POS_PAYMENT);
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
    mutationFn: async ({ checkout, recovery, sessionId }) => {
      const checkSession = () => {
        if (
          !sessionId ||
          useAuthStore.getState().userSession?.id !== sessionId
        ) {
          throw new Error("Session มีการเปลี่ยนแปลง");
        }
      };

      checkSession();

      if (recovery) {
        const existing = await getOrderByRequestId(checkout.requestId);

        checkSession();

        if (existing) {
          return existing;
        }
      }

      return createOrder(checkout.body);
    },

    onSuccess: async (order, variables) => {
      if (useAuthStore.getState().userSession?.id !== variables.sessionId) {
        return;
      }

      useCartStore.getState().resolveCheckout(variables.checkout);

      clearCart();

      setIsSaveOrderOpen(false);

      await queryClient.invalidateQueries({
        queryKey: ["orders"],
      });

      showToast(`บันทึกรายการ ${order.orderNo} สำเร็จ`);
    },

    onError: (error, variables) => {
      if (useAuthStore.getState().userSession?.id !== variables.sessionId) {
        return;
      }

      const isRejected =
        !variables.recovery &&
        [400, 403, 404, 409, 422].includes(error.status) &&
        error.message !== "Request ID already used";

      if (isRejected) {
        useCartStore.getState().resolveCheckout(variables.checkout);

        return;
      }

      // ยังไม่ทราบผล ให้ปิด Modal แล้วแสดง Recovery Banner
      setIsSaveOrderOpen(false);
    },

    onSettled: () => {
      submittingSaveRef.current = false;
    },
  });

  // Scanner Status
  const isScannerEnabled =
    !pendingCheckout &&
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
    if (!canCreateOrder || pendingCheckout) return;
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

  const validateCartBeforeCheckout = async () => {
    if (checkingCartRef.current) return false;

    const sessionId = useAuthStore.getState().userSession?.id;

    if (!sessionId) return false;

    checkingCartRef.current = true;

    try {
      const result = await refetchProducts();

      if (useAuthStore.getState().userSession?.id !== sessionId) {
        return false;
      }

      if (result.isError || !Array.isArray(result.data)) {
        throw new Error("ไม่สามารถตรวจสอบข้อมูลสินค้าล่าสุดได้");
      }

      const { syncCartProducts } = useCartStore.getState();

      const { changed, messages } = syncCartProducts(result.data);

      if (changed) {
        await showWarning(`${messages.join(" • ")} กรุณาตรวจสอบตะกร้าอีกครั้ง`);

        return false;
      }

      return useCartStore.getState().items.length > 0;
    } catch (error) {
      await showError(error.message);

      return false;
    } finally {
      checkingCartRef.current = false;
    }
  };

  // Open Save Order Modal
  const handleSaveOrder = async () => {
    if (!INTEGRATION.ORDER_API) return;
    if (!canCreateOrder) return;
    if (saveOrderMutation.isPending) return;
    if (pendingCheckout) return;

    const { items } = useCartStore.getState();

    if (!items.length) return;

    const isValid = await validateCartBeforeCheckout();

    if (!isValid) return;

    saveOrderMutation.reset();

    setIsCartOpen(false);
    setIsSaveOrderOpen(true);
  };

  // Open Payment Modal
  const handlePayment = async () => {
    if (!canPayment) return;
    if (saveOrderMutation.isPending) return;
    if (pendingCheckout) return;

    const { items } = useCartStore.getState();

    if (!items.length) return;

    const isValid = await validateCartBeforeCheckout();

    if (!isValid) return;

    setIsCartOpen(false);
    setIsPaymentOpen(true);
  };

  // Confirm Save Order
  const handleConfirmSaveOrder = (orderInformation) => {
    if (!INTEGRATION.ORDER_API) return;

    if (
      pendingCheckout ||
      !canCreateOrder ||
      saveOrderMutation.isPending ||
      submittingSaveRef.current
    ) {
      return;
    }

    const sessionId = useAuthStore.getState().userSession?.id;

    if (!sessionId) return;

    const { items, discount, getCheckoutRequestId, beginCheckout } =
      useCartStore.getState();

    if (!items.length) return;

    const body = {
      items: items.map((item) => ({
        productId: item.id,
        quantity: item.quantity,
        expectedUnitPrice: item.price,
      })),

      discount,

      ...orderInformation,

      requestId: getCheckoutRequestId(),
    };

    try {
      const checkout = beginCheckout({
        merchantId: merchant?.id,
        userId: user?.id,
        mode: "ORDER",
        body,
      });

      submittingSaveRef.current = true;

      saveOrderMutation.mutate({
        checkout,
        recovery: false,
        sessionId,
      });
    } catch (error) {
      submittingSaveRef.current = false;

      showError(error.message);
    }
  };

  const handleRecoverSaveOrder = () => {
    if (
      !canCreateOrder ||
      abandoningRef.current ||
      saveOrderMutation.isPending ||
      submittingSaveRef.current
    ) {
      return;
    }

    const sessionId = useAuthStore.getState().userSession?.id;

    const checkout = useCartStore
      .getState()
      .getPendingCheckout(merchant?.id, user?.id);

    if (!sessionId || !checkout || checkout.mode !== "ORDER") {
      return;
    }

    submittingSaveRef.current = true;

    saveOrderMutation.mutate({
      checkout,
      recovery: true,
      sessionId,
    });
  };

  const handleAbandonCheckout = async () => {
    if (
      !canCreateOrder ||
      abandoningRef.current ||
      saveOrderMutation.isPending ||
      submittingSaveRef.current ||
      isPaymentOpen ||
      isSaveOrderOpen
    ) {
      return;
    }

    const sessionId = useAuthStore.getState().userSession?.id;

    const checkout = useCartStore
      .getState()
      .getPendingCheckout(merchant?.id, user?.id);

    if (!sessionId || !checkout) return;

    const isSameSession = () =>
      useAuthStore.getState().userSession?.id === sessionId;

    abandoningRef.current = true;
    setIsAbandoning(true);

    try {
      const confirmed = await showConfirm(
        "ระบบจะตรวจสอบว่ารายการเดิมสำเร็จหรือไม่ หากยังไม่สำเร็จ ระบบจะยุติรายการนั้นถาวร การยุติรายการไม่ใช่การคืนเงิน",
        "ยุติรายการที่ค้าง",
      );

      if (!confirmed || !isSameSession()) return;

      const currentCheckout = useCartStore
        .getState()
        .getPendingCheckout(merchant?.id, user?.id);

      if (currentCheckout?.requestId !== checkout.requestId) {
        return;
      }

      const result = await abandonCheckout(checkout.requestId);

      if (!isSameSession()) return;

      if (
        result.status !== "ABANDONED" &&
        !(result.status === "FOUND" && result.order?.id)
      ) {
        throw new Error("ไม่สามารถยืนยันผลของรายการได้");
      }

      const resolved = useCartStore.getState().resolveCheckout(checkout);

      if (!resolved) return;

      saveOrderMutation.reset();

      if (result.status === "FOUND") {
        const order = result.order;

        clearCart();

        queryClient.invalidateQueries({
          queryKey: ["orders"],
        });

        queryClient.invalidateQueries({
          queryKey: ["products"],
        });

        queryClient.invalidateQueries({
          queryKey: ["reports"],
        });

        if (order.status === "PAID" && canPayment) {
          setRecoveredPaidOrder(order);
          setIsPaymentOpen(true);
        } else if (order.status === "CANCELLED") {
          showWarning(`รายการ ${order.orderNo} ถูกยกเลิกแล้ว`);
        } else {
          showToast(`พบรายการเดิม ${order.orderNo}`);
        }

        return;
      }

      // Backend ยืนยันว่า Request ถูกยุติแล้ว
      // เก็บสินค้าในตะกร้าไว้ให้ตรวจสอบก่อน Checkout ใหม่

      showToast("ยุติรายการสำเร็จ กรุณาตรวจสอบตะกร้าอีกครั้ง");
    } catch (error) {
      if (isSameSession()) {
        showError(error.message);
      }
    } finally {
      abandoningRef.current = false;
      setIsAbandoning(false);
    }
  };

  // Close Save Order Modal
  const handleCloseSaveOrder = () => {
    if (saveOrderMutation.isPending || submittingSaveRef.current) {
      return;
    }

    setIsSaveOrderOpen(false);

    saveOrderMutation.reset();
  };

  return (
    <div className="flex h-full min-h-0">
      {/* Product Section */}
      <section className="min-w-0 flex-1 overflow-y-auto p-3 pb-24 md:p-4 md:pb-24 lg:pb-4">
        <div className="flex flex-col gap-4">
          {pendingCheckout && (
            <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div>
                <p className="font-medium text-amber-700">
                  {pendingCheckout.mode === "PAYMENT"
                    ? "มีรายการชำระเงินที่ยังไม่ได้ตรวจสอบผล"
                    : "มีรายการขายที่ยังไม่ได้ตรวจสอบผล"}
                </p>

                <p className="mt-1 text-sm text-amber-600">
                  กรุณาตรวจสอบรายการเดิมก่อนสร้างรายการใหม่
                </p>
              </div>

              {pendingCheckout.mode === "ORDER" &&
                saveOrderMutation.isError && (
                  <p className="text-sm text-danger">
                    {saveOrderMutation.error.message}
                  </p>
                )}

              <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  disabled={
                    isAbandoning ||
                    saveOrderMutation.isPending ||
                    (pendingCheckout.mode === "PAYMENT"
                      ? !canPayment
                      : !canCreateOrder)
                  }
                  onClick={() => {
                    if (abandoningRef.current) return;

                    if (pendingCheckout.mode === "PAYMENT") {
                      setIsPaymentOpen(true);
                    } else {
                      handleRecoverSaveOrder();
                    }
                  }}
                  className="rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                >
                  {saveOrderMutation.isPending
                    ? "กำลังตรวจสอบ..."
                    : "ตรวจสอบรายการเดิม"}
                </button>

                {canCreateOrder && (
                  <button
                    type="button"
                    disabled={
                      isAbandoning ||
                      saveOrderMutation.isPending ||
                      isPaymentOpen ||
                      isSaveOrderOpen
                    }
                    onClick={handleAbandonCheckout}
                    className="rounded-lg border border-danger bg-white px-4 py-2.5 text-sm font-medium text-danger disabled:opacity-50"
                  >
                    {isAbandoning ? "กำลังตรวจสอบ..." : "ยุติรายการที่ค้าง"}
                  </button>
                )}
              </div>
            </div>
          )}
          <ProductSearch
            value={search}
            onChange={setSearch}
            onScan={isScannerEnabled ? handleBarcodeScan : undefined}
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
              canAddToCart={canCreateOrder && !pendingCheckout}
            />
          )}
        </div>
      </section>

      {/* Desktop Cart */}
      {canCreateOrder && !pendingCheckout && isDesktop && (
        <div className="h-full w-[32%] min-w-80 max-w-[440px] shrink-0 border-l border-border">
          <CartPanel onSaveOrder={handleSaveOrder} onPayment={handlePayment} />
        </div>
      )}

      {/* Mobile & Tablet Cart */}
      {canCreateOrder && !pendingCheckout && !isDesktop && (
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
          recoveredOrder={recoveredPaidOrder}
          onClose={() => {
            setIsPaymentOpen(false);
            setRecoveredPaidOrder(null);
          }}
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
