import QRCode from "react-qr-code";
import { formatCurrency } from "../../../utils/formatCurrency";

const QRPayment = ({ total }) => {
  const qrValue = JSON.stringify({
    merchant: "PPOS",
    amount: total,
    currency: "THB",
    mode: "DEMO",
  });

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-full rounded-xl bg-blue-950 py-3 text-center font-semibold text-white">
        QR PAYMENT
      </div>

      <div className="rounded-xl border border-border bg-white p-5">
        <QRCode
          value={qrValue}
          size={180}
        />
      </div>

      <div className="text-center">
        <p className="text-sm text-text-secondary">
          ยอดชำระเงิน
        </p>

        <p className="text-3xl font-semibold text-primary">
          {formatCurrency(total)} ฿
        </p>
      </div>

      <div className="w-full rounded-lg bg-amber-50 p-3 text-center text-xs text-amber-700">
        DEMO QR CODE — ไม่สามารถโอนเงินจริงได้
      </div>
    </div>
  );
};

export default QRPayment;