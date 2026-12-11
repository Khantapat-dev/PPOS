import {
  CircleCheck,
  Banknote,
  QrCode,
} from "lucide-react";

import { formatCurrency } from "../../../utils/formatCurrency";

const SuccessDisplay = ({ display }) => {
  const { total = 0, payment } = display;

  const isCash = payment?.method === "CASH";

  const receivedAmount =
    payment?.receivedAmount ?? 0;

  const change = payment?.change ?? 0;

  return (
    <div className="mx-auto flex min-h-full max-w-250 flex-col items-center justify-center gap-6 p-6 text-center md:gap-8 md:p-8">

      {/* Success Icon */}
      <div className="flex size-24 items-center justify-center rounded-full bg-green-50 md:size-32">
        <CircleCheck
          strokeWidth={1.5}
          className="size-14 text-success md:size-20"
        />
      </div>

      {/* Success Message */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold md:text-5xl">
          ชำระเงินสำเร็จ
        </h1>

        <p className="text-lg text-text-secondary md:text-2xl">
          Payment Successful
        </p>
      </div>

      {/* Paid Amount */}
      <div className="space-y-2">
        <p className="text-lg text-text-secondary md:text-xl">
          ยอดที่ชำระ
        </p>

        <p className="break-words text-5xl font-bold tabular-nums text-success md:text-7xl">
          ฿{formatCurrency(total)}
        </p>
      </div>

      {/* Payment Summary */}
      <div className="w-full max-w-xl space-y-5 rounded-2xl border border-border bg-white p-6 text-left md:p-8">

        {/* Payment Method */}
        <div className="flex items-center justify-between gap-3">
          <span className="text-text-secondary md:text-xl">
            วิธีชำระเงิน
          </span>

          <div className="flex items-center gap-2 font-medium md:text-xl">
            {isCash ? (
              <Banknote size={24} />
            ) : (
              <QrCode size={24} />
            )}

            {isCash ? "เงินสด" : "QR Payment"}
          </div>
        </div>

        {/* Cash Information */}
        {isCash && (
          <>
            <div className="flex items-center justify-between gap-3 border-t border-border pt-5">
              <span className="text-text-secondary md:text-xl">
                เงินที่รับ
              </span>

              <span className="text-lg font-semibold tabular-nums md:text-2xl">
                ฿{formatCurrency(receivedAmount)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-text-secondary md:text-xl">
                เงินทอน
              </span>

              <span className="text-3xl font-bold tabular-nums text-success md:text-4xl">
                ฿{formatCurrency(change)}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Thank You Message */}
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold md:text-3xl">
          ขอบคุณที่ใช้บริการ
        </h2>

        <p className="text-text-secondary md:text-xl">
          Thank you for shopping with us
        </p>
      </div>
    </div>
  );
};

export default SuccessDisplay;