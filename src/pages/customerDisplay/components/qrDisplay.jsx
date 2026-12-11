import QRCode from "react-qr-code";

import { formatCurrency } from "../../../utils/formatCurrency";

const QRDisplay = ({ display }) => {
  const { total = 0, payment } = display;

  const qrValue = payment?.qrValue;

  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-5 p-6 text-center md:gap-6">

      <h1 className="text-3xl font-bold md:text-4xl">
        สแกนเพื่อชำระเงิน
      </h1>

      {/* QR Card */}
      <div className="w-full max-w-80 overflow-hidden rounded-2xl border border-border bg-white">

        <div className="bg-blue-950 px-4 py-4 text-lg font-semibold text-white">
          QR PAYMENT
        </div>

        <div className="flex justify-center p-6">
          {qrValue ? (
            <QRCode
              value={qrValue}
              size={256}
              style={{
                width: "100%",
                height: "auto",
                maxWidth: 256,
              }}
            />
          ) : (
            <p className="text-text-secondary">
              กำลังรอ QR Code
            </p>
          )}
        </div>
      </div>

      {/* Total */}
      <div className="space-y-2">
        <p className="text-lg text-text-secondary md:text-xl">
          ยอดที่ต้องชำระ
        </p>

        <p className="text-4xl font-bold tabular-nums text-primary md:text-6xl">
          ฿{formatCurrency(total)}
        </p>
      </div>

      {/* Demo Warning */}
      <div className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700">
        DEMO QR CODE — ไม่สามารถโอนเงินจริงได้
      </div>

      {/* Waiting Status */}
      <div className="flex items-center gap-3">
        <span className="size-2.5 animate-pulse rounded-full bg-primary" />

        <p className="text-text-secondary md:text-lg">
          รอการยืนยันการชำระเงิน
        </p>
      </div>
    </div>
  );
};

export default QRDisplay;