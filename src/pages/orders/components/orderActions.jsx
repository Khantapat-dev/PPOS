import { Printer, Wallet, XCircle } from "lucide-react";

const OrderActions = ({
  order,
  onPayment,
  onCancel,
  onPrint,
  isPending = false,
}) => {
  if (order.status === "PENDING") {
    return (
      <div className="grid grid-cols-2 gap-2 md:gap-3">
        <button
          type="button"
          disabled={isPending}
          onClick={() => onCancel(order)}
          className="flex h-11 items-center justify-center gap-1 rounded-lg border border-danger text-sm font-medium text-danger transition-colors hover:bg-red-50 disabled:opacity-50 md:gap-2"
        >
          <XCircle size={17} className="shrink-0" />
          ยกเลิก
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={() => onPayment(order)}
          className="flex h-11 items-center justify-center gap-1 rounded-lg bg-primary text-sm font-medium text-white transition-colors hover:bg-primary-hover disabled:opacity-50 md:gap-2"
        >
          <Wallet size={17} className="shrink-0" />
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
        className="flex h-11 w-full items-center justify-center gap-1 rounded-lg border border-primary text-sm font-medium text-primary transition-colors hover:bg-primary-light md:gap-2"
      >
        <Printer size={18} className="shrink-0" />
        พิมพ์ใบเสร็จ
      </button>
    );
  }

  return null;
};

export default OrderActions;