import { useRef, useState } from "react";
import { Banknote, QrCode } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import Modal from "../../../components/ui/modal";
import useCartStore from "../../../stores/cartStore";
import {
  createPayment,
  getOrderByRequestId,
} from "../../../controllers/orderController";
import { formatCurrency } from "../../../utils/formatCurrency";

import CashPayment from "./cashPayment";
import QRPayment from "./QRPayment";
import PaymentSuccess from "./paymentSuccess";
import usePermission from "../../../hooks/usePermission";
import { PERMISSIONS } from "../../../config/permission";
import usePaymentDisplaySync from "../../../hooks/usePaymentDisplaySync";
import useAuth from "../../../hooks/useAuth";
import useAuthStore from "../../../stores/authStore";
import { showError } from "../../../utils/alertUtils";

const PaymentModal = ({
  open,
  onClose,
  order = null,
  recoveredOrder = null,
}) => {
  const queryClient = useQueryClient();
  const submittingRef = useRef(false);

  const [method, setMethod] = useState("CASH");
  const [receivedAmount, setReceivedAmount] = useState("");
  const [localPaidOrder, setPaidOrder] = useState(null);

  const paidOrder = recoveredOrder ?? localPaidOrder;

  const cartItems = useCartStore((state) => state.items);
  const cartDiscount = useCartStore((state) => state.discount);
  const cartTotal = useCartStore((state) => state.getTotal());
  const clearCart = useCartStore((state) => state.clearCart);
  const isExistingOrder = Boolean(order);
  const { merchant, user } = useAuth();

  const pendingCheckout = useCartStore((state) =>
    state.getPendingCheckout(merchant?.id, user?.id),
  );

  const pendingPayment =
    !isExistingOrder && pendingCheckout?.mode === "PAYMENT"
      ? pendingCheckout
      : null;
  const { hasAllPermissions } = usePermission();

  const canReceivePayment = hasAllPermissions(
    isExistingOrder
      ? [PERMISSIONS.ORDERS_VIEW, PERMISSIONS.POS_PAYMENT]
      : [
          PERMISSIONS.POS_VIEW,
          PERMISSIONS.POS_CREATE_ORDER,
          PERMISSIONS.POS_PAYMENT,
        ],
  );
  const items = isExistingOrder ? order.items : cartItems;
  const discount = isExistingOrder ? order.discount : cartDiscount;
  const total = isExistingOrder ? order.total : cartTotal;

  const canSyncPaymentDisplay = canReceivePayment;

  usePaymentDisplaySync({
    open,
    enabled: canSyncPaymentDisplay,
    method,
    total,
    receivedAmount,
    paidOrder,
  });

  const paymentMutation = useMutation({
    mutationFn: async ({ body, recovery, sessionId }) => {
      const checkSession = () => {
        if (
          !sessionId ||
          useAuthStore.getState().userSession?.id !== sessionId
        ) {
          throw new Error("Session มีการเปลี่ยนแปลง");
        }
      };

      checkSession();

      // ตรวจสอบรายการเดิมก่อน Retry
      if (recovery) {
        const existing = await getOrderByRequestId(body.requestId);

        checkSession();

        if (existing) {
          if (existing.status !== "PAID") {
            throw new Error(
              "พบรายการเดิม แต่สถานะไม่ใช่ PAID กรุณาตรวจสอบประวัติการขาย",
            );
          }

          return existing;
        }
      }

      // ส่ง Payload เดิมและ Request ID เดิม
      return createPayment(body);
    },

    onSuccess: (order, variables) => {
      if (useAuthStore.getState().userSession?.id !== variables.sessionId) {
        return;
      }

      setPaidOrder(order);

      if (variables.checkout) {
        useCartStore.getState().resolveCheckout(variables.checkout);
      }

      if (!variables.body.orderId) {
        clearCart();
      }

      queryClient.invalidateQueries({
        queryKey: ["products"],
      });

      queryClient.invalidateQueries({
        queryKey: ["orders"],
      });

      queryClient.invalidateQueries({
        queryKey: ["reports"],
      });
    },

    onError: (error, variables) => {
      // Recovery ที่ยังไม่สำเร็จต้องเก็บ Snapshot ไว้
      if (!variables.checkout || variables.recovery) {
        return;
      }

      // Explicit rejection จากการส่งครั้งแรก
      const isRejected =
        [400, 403, 404, 409, 422].includes(error.status) &&
        error.message !== "Request ID already used";

      if (
        isRejected &&
        useAuthStore.getState().userSession?.id === variables.sessionId
      ) {
        useCartStore.getState().resolveCheckout(variables.checkout);
      }
    },

    onSettled: () => {
      submittingRef.current = false;
    },
  });

  const received = Number(receivedAmount);

  const canPay =
    (isExistingOrder || !pendingCheckout) &&
    canReceivePayment &&
    !paidOrder &&
    (!isExistingOrder || order.status === "PENDING") &&
    items.length > 0 &&
    !paymentMutation.isPending &&
    (method === "QR" ||
      (String(receivedAmount).trim() !== "" &&
        Number.isFinite(received) &&
        received >= total));

  const handleConfirmPayment = () => {
    if (!canPay || submittingRef.current) return;

    const sessionId = useAuthStore.getState().userSession?.id;

    const paymentBody = {
      method,

      ...(method === "CASH" && {
        receivedAmount: Number(receivedAmount),
      }),
    };

    const body = isExistingOrder
      ? {
          ...paymentBody,
          orderId: order.id,
        }
      : {
          ...paymentBody,

          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
            expectedUnitPrice: item.price,
          })),

          discount,

          requestId: useCartStore.getState().getCheckoutRequestId(),
        };

    try {
      if (!sessionId) {
        throw new Error("ไม่พบ Session");
      }

      const checkout = isExistingOrder
        ? null
        : useCartStore.getState().beginCheckout({
            merchantId: merchant?.id,
            userId: user?.id,
            mode: "PAYMENT",
            body,
          });

      submittingRef.current = true;

      paymentMutation.mutate({
        body: checkout?.body ?? body,
        checkout,
        recovery: false,
        sessionId,
      });
    } catch (error) {
      submittingRef.current = false;

      showError(error.message);
    }
  };

  const handleRecoverPayment = () => {
    if (
      !canReceivePayment ||
      !pendingPayment ||
      submittingRef.current ||
      paymentMutation.isPending
    ) {
      return;
    }

    const sessionId = useAuthStore.getState().userSession?.id;

    if (!sessionId) return;

    submittingRef.current = true;

    paymentMutation.mutate({
      body: pendingPayment.body,
      checkout: pendingPayment,
      recovery: true,
      sessionId,
    });
  };

  const handleClose = () => {
    if (submittingRef.current) return;

    setMethod("CASH");
    setReceivedAmount("");
    setPaidOrder(null);

    paymentMutation.reset();

    onClose();
  };

  const methods = [
    {
      value: "CASH",
      label: "เงินสด",
      icon: Banknote,
    },
    {
      value: "QR",
      label: "QR Payment",
      icon: QrCode,
    },
  ];

  return (
    <Modal
      open={open && canReceivePayment}
      title={paidOrder ? "Payment Success" : "ชำระเงิน"}
      onClose={handleClose}
      closable={!paymentMutation.isPending}
    >
      {paidOrder ? (
        <PaymentSuccess order={paidOrder} onClose={handleClose} />
      ) : pendingPayment ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-amber-50 p-4">
            <h3 className="font-semibold text-amber-700">
              กำลังตรวจสอบผลการชำระเงิน
            </h3>

            <p className="mt-2 text-sm text-amber-600">
              กรุณาอย่าชำระเงินซ้ำหรือสร้างรายการใหม่
              จนกว่าจะตรวจสอบผลรายการเดิมสำเร็จ
            </p>
          </div>

          {paymentMutation.isError && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-danger">
              {paymentMutation.error.message}
            </p>
          )}

          <button
            type="button"
            disabled={paymentMutation.isPending}
            onClick={handleRecoverPayment}
            className="h-12 w-full rounded-lg bg-primary font-medium text-white disabled:opacity-50"
          >
            {paymentMutation.isPending
              ? "กำลังดำเนินการ..."
              : "ตรวจสอบและส่งรายการเดิมอีกครั้ง"}
          </button>
        </div>
      ) : (
        <div className="space-y-4 sm:space-y-5">
          {/* Total */}
          <div className="rounded-xl bg-background p-3 text-center sm:p-5">
            <p className="text-sm text-text-secondary">ยอดที่ต้องชำระ</p>

            <p className="mt-1 break-words text-3xl font-semibold tabular-nums text-primary sm:text-4xl">
              {formatCurrency(total)} ฿
            </p>
          </div>

          {/* Payment Method */}
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {methods.map((item) => {
              const Icon = item.icon;
              const active = method === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  disabled={paymentMutation.isPending}
                  onClick={() => setMethod(item.value)}
                  className={`flex min-w-0 flex-col items-center justify-center gap-2 rounded-xl border p-3 transition sm:p-4 ${
                    active
                      ? "border-primary bg-primary-light text-primary"
                      : "border-border text-text-secondary"
                  }`}
                >
                  <Icon size={28} />

                  <span className="text-sm font-medium">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Payment Content */}
          {method === "CASH" ? (
            <CashPayment
              total={total}
              receivedAmount={receivedAmount}
              onChange={setReceivedAmount}
            />
          ) : (
            <QRPayment total={total} />
          )}

          {/* Error Message */}
          {paymentMutation.isError && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-danger">
              {paymentMutation.error.message}
            </div>
          )}

          {/* Confirm Payment */}
          <button
            type="button"
            disabled={!canPay}
            onClick={handleConfirmPayment}
            className="h-12 w-full rounded-lg bg-primary font-semibold text-white hover:bg-primary-hover disabled:bg-disabled"
          >
            {paymentMutation.isPending
              ? "กำลังดำเนินการ..."
              : method === "QR"
                ? "จำลองชำระเงินสำเร็จ"
                : "ยืนยันการชำระเงิน"}
          </button>
        </div>
      )}
    </Modal>
  );
};

export default PaymentModal;
