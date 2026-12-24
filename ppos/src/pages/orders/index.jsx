import { useEffect, useMemo, useState } from "react";
import { ReceiptText } from "lucide-react";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useOrders } from "../../hooks/useOrders";
import { useSettings } from "../../hooks/useSettings";
import { printReceipt } from "../../utils/printReceipt";

import { cancelOrder } from "../../controllers/orderController";

import { getDateKey } from "../../utils/formatDate";

import PaymentModal from "../home/components/paymentModal";
import Modal from "../../components/ui/modal";

import OrderFilter from "./components/orderFilter";
import OrderTable from "./components/orderTable";
import OrderDetail from "./components/orderDetail";

import useMediaQuery from "../../hooks/useMediaQuery";

import BottomSheet from "../../components/ui/bottomSheet";
import FloatingButton from "../../components/ui/floatingButton";
import usePermission from "../../hooks/usePermission";
import { PERMISSIONS } from "../../config/permission";
import { showError } from "../../utils/alertUtils";

const EMPTY_ARRAY = [];
const OrdersPage = () => {
  const { hasPermission } = usePermission();

  const canView = hasPermission(PERMISSIONS.ORDERS_VIEW);

  const canCancel = canView && hasPermission(PERMISSIONS.ORDERS_CANCEL);

  const canPayment = canView && hasPermission(PERMISSIONS.POS_PAYMENT);

  const canPrint = canView && hasPermission(PERMISSIONS.ORDERS_PRINT);
  const { data: settings } = useSettings();
  const queryClient = useQueryClient();

  // State
  const [filters, setFilters] = useState({
    search: "",
    startDate: "",
    endDate: "",
    status: "all",
  });

  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const [isDetailOpen, setIsDetailOpen] = useState(false);

  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const [paymentOrder, setPaymentOrder] = useState(null);

  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");

    const handleResize = (event) => {
      if (event.matches) {
        setIsDetailOpen(false);
      }
    };

    mediaQuery.addEventListener("change", handleResize);

    return () => {
      mediaQuery.removeEventListener("change", handleResize);
    };
  }, []);

  // Fetch Orders
  const { data, isLoading, isError, refetch } = useOrders();

  const orders = data ?? EMPTY_ARRAY;

  // Cancel Order Mutation
  const cancelMutation = useMutation({
    mutationFn: cancelOrder,

    onSuccess: () => {
      setCancelTarget(null);

      queryClient.invalidateQueries({
        queryKey: ["orders"],
      });

      queryClient.invalidateQueries({
        queryKey: ["reports"],
      });
    },
  });

  // Filter Orders
  const filteredOrders = useMemo(() => {
    const keyword = filters.search.trim().toLowerCase();

    return orders
      .filter((order) => {
        const orderDate = getDateKey(order.createdAt);

        const matchesSearch = [
          order.orderNo,
          order.cashier,
          order.customer?.name,
          order.customer?.phone,
          order.note,
        ].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(keyword),
        );

        const matchesStatus =
          filters.status === "all" || order.status === filters.status;

        const matchesStartDate =
          !filters.startDate || orderDate >= filters.startDate;

        const matchesEndDate = !filters.endDate || orderDate <= filters.endDate;

        return (
          matchesSearch && matchesStatus && matchesStartDate && matchesEndDate
        );
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [orders, filters]);

  // Selected Order
  const selectedOrder =
    filteredOrders.find((order) => order.id === selectedOrderId) ?? null;

  // Handlers
  const handlePayment = (order) => {
    if (!canPayment) return;
    if (order.status !== "PENDING") return;

    setIsDetailOpen(false);
    setPaymentOrder(order);
  };

  const handleCancel = (order) => {
    if (!canCancel) return;
    if (order.status !== "PENDING") return;

    cancelMutation.reset();

    setIsDetailOpen(false);
    setCancelTarget(order);
  };

  const handleConfirmCancel = () => {
    if (!canCancel) return;
    if (!cancelTarget || cancelMutation.isPending) {
      return;
    }

    cancelMutation.mutate(cancelTarget.id);
  };

  const handlePrint = (order) => {
    if (!canPrint || order.status !== "PAID") return;

    try {
      printReceipt(order, settings);
    } catch (error) {
      showError(error.message);
    }
  };

  const handleSelectOrder = (orderId) => {
    setSelectedOrderId(orderId);

    if (!isDesktop) {
      setIsDetailOpen(true);
    }
  };

  const handleCloseDetail = () => {
    setIsDetailOpen(false);

    if (isDesktop) {
      setSelectedOrderId(null);
    }
  };

  const handleFilterChange = (nextFilters) => {
    setFilters(nextFilters);
    setSelectedOrderId(null);
    setIsDetailOpen(false);
  };

  return (
    <div className="flex h-full min-h-0">
      {/* Orders Section */}
      <section className="min-w-0 flex-1 overflow-y-auto p-3 pb-24 md:p-5 md:pb-24 lg:pb-5">
        <div className="space-y-4 md:space-y-5">
          <div>
            <h1 className="text-xl font-semibold md:text-2xl">ประวัติการขาย</h1>

            <p className="mt-1 text-sm text-text-secondary">
              จัดการและตรวจสอบรายการขายทั้งหมด
            </p>
          </div>

          <OrderFilter filters={filters} onChange={handleFilterChange} />

          {isLoading ? (
            <div className="py-20 text-center text-text-secondary">
              กำลังโหลดรายการ...
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 py-20">
              <p className="text-danger">ไม่สามารถโหลดรายการได้</p>

              <button
                type="button"
                onClick={() => refetch()}
                className="rounded-lg bg-primary px-5 py-2 text-white"
              >
                ลองใหม่
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm text-text-secondary">
                ทั้งหมด {filteredOrders.length} รายการ
              </p>

              <OrderTable
                orders={filteredOrders}
                selectedOrderId={selectedOrderId}
                onSelect={handleSelectOrder}
              />
            </>
          )}
        </div>
      </section>

      {/* Desktop Order Detail */}
      {isDesktop && (
        <div className="h-full w-[32%] min-w-80 max-w-[440px] shrink-0 border-l border-border">
          <OrderDetail
            order={selectedOrder}
            onClose={handleCloseDetail}
            onPayment={handlePayment}
            onCancel={handleCancel}
            onPrint={handlePrint}
            isPending={cancelMutation.isPending}
          />
        </div>
      )}

      {/* Mobile / Tablet Order Detail */}
      {!isDesktop && selectedOrder && (
        <>
          {!isDetailOpen && (
            <FloatingButton
              icon={ReceiptText}
              label="เปิดรายละเอียดรายการขาย"
              onClick={() => setIsDetailOpen(true)}
            />
          )}

          <BottomSheet
            open={isDetailOpen}
            title="รายละเอียดรายการ"
            onClose={handleCloseDetail}
          >
            <div className="h-[70dvh]">
              <OrderDetail
                order={selectedOrder}
                showHeader={false}
                onClose={handleCloseDetail}
                onPayment={handlePayment}
                onCancel={handleCancel}
                onPrint={handlePrint}
                isPending={cancelMutation.isPending}
              />
            </div>
          </BottomSheet>
        </>
      )}

      {/* Payment Modal */}
      <PaymentModal
        open={canPayment && Boolean(paymentOrder)}
        order={paymentOrder}
        onClose={() => setPaymentOrder(null)}
      />

      {/* Cancel Confirmation */}
      <Modal
        open={canCancel && Boolean(cancelTarget)}
        title="ยืนยันการยกเลิกรายการ"
        closable={!cancelMutation.isPending}
        onClose={() => setCancelTarget(null)}
      >
        <div className="space-y-4">
          <p className="text-text-secondary">
            ต้องการยกเลิกรายการ{" "}
            <span className="font-semibold text-text-primary">
              {cancelTarget?.orderNo}
            </span>{" "}
            หรือไม่?
          </p>

          <p className="text-sm text-danger">
            รายการที่ยกเลิกแล้วจะไม่สามารถชำระเงินได้
          </p>

          {cancelMutation.isError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-danger">
              {cancelMutation.error.message}
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              disabled={cancelMutation.isPending}
              onClick={() => setCancelTarget(null)}
              className="h-11 rounded-lg border border-border"
            >
              กลับ
            </button>

            <button
              type="button"
              disabled={cancelMutation.isPending}
              onClick={handleConfirmCancel}
              className="h-11 rounded-lg bg-danger font-medium text-white disabled:opacity-50"
            >
              {cancelMutation.isPending
                ? "กำลังดำเนินการ..."
                : "ยืนยันการยกเลิก"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default OrdersPage;
