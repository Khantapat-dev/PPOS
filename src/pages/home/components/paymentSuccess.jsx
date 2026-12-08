import { CircleCheck } from "lucide-react";
import { formatCurrency } from "../../../utils/formatCurrency";
import { Printer } from "lucide-react";
import { useSettings } from "../../../hooks/useSettings";
import { printReceipt } from "../../../utils/printReceipt";

const PaymentSuccess = ({ order, onClose }) => {
  const { data: settings } = useSettings();

  const handlePrint = () => {
    try {
      printReceipt(order, settings);
    } catch (error) {
      alert(error.message);
    }
  };
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex size-24 items-center justify-center rounded-full bg-green-50">
        <CircleCheck size={56} strokeWidth={1.5} className="text-green-600" />
      </div>

      <div className="text-center">
        <h3 className="text-2xl font-semibold">ชำระเงินสำเร็จ</h3>

        <p className="mt-1 text-sm text-text-secondary">{order.orderNo}</p>
      </div>

      <div className="w-full space-y-3 rounded-xl bg-background p-4">
        <div className="flex justify-between">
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

      <button
        type="button"
        onClick={handlePrint}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-primary font-medium text-primary hover:bg-primary-light"
      >
        <Printer size={20} />
        พิมพ์ใบเสร็จ
      </button>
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
