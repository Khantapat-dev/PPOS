import { CircleCheck } from "lucide-react";
import { formatCurrency } from "../../../utils/formatCurrency";
import { Printer } from "lucide-react";
import { useSettings } from "../../../hooks/useSettings";
import { printReceipt } from "../../../utils/printReceipt";
import usePermission from "../../../hooks/usePermission";
import { PERMISSIONS } from "../../../config/permission";
import { showError } from "../../../utils/alertUtils";

const PaymentSuccess = ({ order, onClose }) => {
  const { hasPermission } = usePermission();

  const canPrint = hasPermission(PERMISSIONS.ORDERS_PRINT);
  const { data: settings } = useSettings();

  const handlePrint = () => {
    if (!canPrint) return;
    try {
      printReceipt(order, settings);
    } catch (error) {
      showError(error.message);
    }
  };
  return (
    <div className="flex min-w-0 flex-col items-center gap-3 sm:gap-4">
      <div className="flex size-20 items-center justify-center rounded-full bg-green-50 sm:size-24">
        <CircleCheck
          strokeWidth={1.5}
          className="size-12 text-green-600 sm:size-14"
        />
      </div>

      <div className="text-center">
        <h3 className="text-xl font-semibold sm:text-2xl">ชำระเงินสำเร็จ</h3>

        <p className="mt-1 text-sm text-text-secondary">{order.orderNo}</p>
      </div>

      <div className="w-full min-w-0 space-y-3 rounded-xl bg-background p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span>ยอดชำระเงิน</span>

          <span className="font-semibold">{formatCurrency(order.total)} ฿</span>
        </div>

        {order.payment.method === "CASH" && (
          <>
            <div className="flex justify-between">
              <span>รับเงิน</span>

              <span>{formatCurrency(order.payment.receivedAmount)} ฿</span>
            </div>

            <div className="flex justify-between border-t border-border pt-3">
              <span>เงินทอน</span>

              <span className="text-xl font-semibold text-green-600">
                {formatCurrency(order.payment.change)} ฿
              </span>
            </div>
          </>
        )}
      </div>

      {canPrint && (
        <button
          type="button"
          onClick={handlePrint}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-primary font-medium text-primary transition-colors hover:bg-primary-light"
        >
          <Printer size={20} />
          พิมพ์ใบเสร็จ
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        className="h-12 w-full rounded-lg bg-primary font-medium text-white hover:bg-primary-hover"
      >
        เริ่มรายการใหม่
      </button>
    </div>
  );
};

export default PaymentSuccess;
