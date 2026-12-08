import {
  Printer,
  Wallet,
  XCircle,
} from "lucide-react";

const OrderActions = ({
  order,
  onPayment,
  onCancel,
  onPrint,
  isPending = false,
}) => {
  if (order.status === "PENDING") {
    return (
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          disabled={isPending}
          onClick={() => onCancel(order)}
          className="flex h-11 items-center justify-center gap-2 rounded-lg border border-danger text-sm font-medium text-danger hover:bg-red-50 disabled:opacity-50"
        >
          <XCircle size={17} />
          ยกเลิก
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={() => onPayment(order)}
          className="flex h-11 items-center justify-center gap-2 rounded-lg bg-primary text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50"
        >
          <Wallet size={17} />
          ชำระเงิน
        </button>
      </div>
    );
  }

  if (order.status === "PAID") {
    return (
      <button
        type="button"
        onClick={() => onPrint(order)}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-primary font-medium text-primary hover:bg-primary-light"
      >
        <Printer size={18} />
        พิมพ์ใบเสร็จ
      </button>
    );
  }

  return null;
};

export default OrderActions;