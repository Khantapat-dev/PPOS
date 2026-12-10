import { useMemo, useState } from "react";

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

const EMPTY_ARRAY = [];
const OrdersPage = () => {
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

  const [paymentOrder, setPaymentOrder] = useState(null);

  const [cancelTarget, setCancelTarget] = useState(null);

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
    if (order.status !== "PENDING") return;

    setPaymentOrder(order);
  };

  const handleCancel = (order) => {
    cancelMutation.reset();

    setCancelTarget(order);
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget || cancelMutation.isPending) {
      return;
    }

    cancelMutation.mutate(cancelTarget.id);
  };

  const handlePrint = (order) => {
    try {
      printReceipt(order, settings);
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="flex h-full min-h-0">
      {/* Orders Section */}
      <section className="min-w-0 flex-1 overflow-y-auto p-5">
        <div className="space-y-5">
          <div>
            <h1 className="text-2xl font-semibold">ประวัติการขาย</h1>

            <p className="mt-1 text-sm text-text-secondary">
              จัดการและตรวจสอบรายการขายทั้งหมด
            </p>
          </div>

          <OrderFilter filters={filters} onChange={setFilters} />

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
                onSelect={setSelectedOrderId}
              />
            </>
          )}
        </div>
      </section>

      {/* Order Detail */}
      <OrderDetail
        order={selectedOrder}
        onClose={() => setSelectedOrderId(null)}
        onPayment={handlePayment}
        onCancel={handleCancel}
        onPrint={handlePrint}
        isPending={cancelMutation.isPending}
      />

      {/* Payment Modal */}
      <PaymentModal
        open={Boolean(paymentOrder)}
        order={paymentOrder}
        onClose={() => setPaymentOrder(null)}
      />

      {/* Cancel Confirmation */}
      <Modal
        open={Boolean(cancelTarget)}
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
