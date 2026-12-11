import {
  Printer,
  Wallet,
  XCircle,
} from "lucide-react";

import usePermission from "../../../hooks/usePermission";
import { PERMISSIONS } from "../../../config/permission";

const OrderActions = ({
  order,
  onPayment,
  onCancel,
  onPrint,
  isPending = false,
}) => {
  const { hasPermission } = usePermission();

  const canView = hasPermission(
    PERMISSIONS.ORDERS_VIEW,
  );

  const canCancel =
    canView &&
    hasPermission(PERMISSIONS.ORDERS_CANCEL);

  const canPayment =
    canView &&
    hasPermission(PERMISSIONS.POS_PAYMENT);

  const canPrint =
    canView &&
    hasPermission(PERMISSIONS.ORDERS_PRINT);

  if (order.status === "PENDING") {
    if (!canCancel && !canPayment) {
      return null;
    }

    return (
      <div
        className={`grid gap-2 md:gap-3 ${
          canCancel && canPayment
            ? "grid-cols-2"
            : "grid-cols-1"
        }`}
      >
        {canCancel && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => onCancel(order)}
            className="flex h-11 items-center justify-center gap-1 rounded-lg border border-danger text-sm font-medium text-danger transition-colors hover:bg-red-50 disabled:opacity-50 md:gap-2"
          >
            <XCircle
              size={17}
              className="shrink-0"
            />
            ยกเลิก
          </button>
        )}

        {canPayment && (
          <button
            type="button"
            disabled={isPending}
            onClick={() => onPayment(order)}
            className="flex h-11 items-center justify-center gap-1 rounded-lg bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50 md:gap-2"
          >
            <Wallet
              size={17}
              className="shrink-0"
            />
            ชำระเงิน
          </button>
        )}
      </div>
    );
  }

  if (order.status === "PAID" && canPrint) {
    return (
      <button
        type="button"
        onClick={() => onPrint(order)}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-primary text-sm font-medium text-primary transition-colors hover:bg-primary-light"
      >
        <Printer
          size={18}
          className="shrink-0"
        />
        พิมพ์ใบเสร็จ
      </button>
    );
  }

  return null;
};

export default OrderActions;