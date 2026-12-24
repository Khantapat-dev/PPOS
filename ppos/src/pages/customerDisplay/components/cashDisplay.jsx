import { Banknote } from "lucide-react";

import { formatCurrency } from "../../../utils/formatCurrency";

const CashDisplay = ({ display }) => {
  const { total = 0, payment } = display;

  const received = payment?.receivedAmount ?? 0;
  const change = payment?.change ?? 0;

  const remaining = Math.max(
    0,
    (Math.round(total * 100) -
      Math.round(received * 100)) / 100,
  );

  return (
    <div className="mx-auto flex min-h-full max-w-300 flex-col justify-center gap-6 p-4 md:gap-8 md:p-8">

      {/* Payment Header */}
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex size-20 items-center justify-center rounded-full bg-primary-light text-primary md:size-28">
          <Banknote
            strokeWidth={1.5}
            className="size-10 md:size-14"
          />
        </div>

        <h1 className="text-2xl font-bold md:text-4xl">
          ชำระด้วยเงินสด
        </h1>

        <p className="text-lg text-text-secondary md:text-2xl">
          ยอดที่ต้องชำระ
        </p>

        <p className="break-words text-5xl font-bold tabular-nums text-primary md:text-7xl">
          ฿{formatCurrency(total)}
        </p>
      </div>

      {/* Payment Information */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

        {/* Received Amount */}
        <div className="rounded-2xl border border-border bg-white p-6 md:p-10">
          <p className="text-lg text-text-secondary md:text-2xl">
            เงินที่รับ
          </p>

          <p className="mt-3 break-words text-3xl font-bold tabular-nums md:text-5xl">
            ฿{formatCurrency(received)}
          </p>
        </div>

        {/* Change */}
        <div className="rounded-2xl border border-border bg-white p-6 md:p-10">
          <p className="text-lg text-text-secondary md:text-2xl">
            เงินทอน
          </p>

          <p className="mt-3 break-words text-3xl font-bold tabular-nums text-success md:text-5xl">
            ฿{formatCurrency(change)}
          </p>
        </div>
      </div>

      {/* Payment Status */}
      <div className="flex items-center justify-center gap-3 text-center">
        <span className="size-2.5 shrink-0 animate-pulse rounded-full bg-primary" />

        <p className="text-base text-text-secondary md:text-xl">
          {remaining > 0
            ? `ยอดเงินที่ยังขาด ฿${formatCurrency(remaining)}`
            : "รอการยืนยันการชำระเงิน"}
        </p>
      </div>
    </div>
  );
};

export default CashDisplay;