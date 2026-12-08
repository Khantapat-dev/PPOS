import {
  Wallet,
  ReceiptText,
  Banknote,
  QrCode,
} from "lucide-react";

import SummaryCard from "./summaryCard";

import {
  formatCurrency,
} from "../../../utils/formatCurrency";

const ReportSummary = ({ summary }) => {
  const cards = [
    {
      title: "ยอดขายทั้งหมด",
      value: `${formatCurrency(summary.totalRevenue)} ฿`,
      icon: Wallet,
      description: "ยอดขายสุทธิหลังหักส่วนลด",
    },
    {
      title: "จำนวนบิลทั้งหมด",
      value: `${summary.totalOrders.toLocaleString()} บิล`,
      icon: ReceiptText,
      iconColor: "text-blue-600",
      iconBackground: "bg-blue-50",
      description: "เฉพาะรายการที่ชำระเงินสำเร็จ",
    },
    {
      title: "ยอดขายเงินสด",
      value: `${formatCurrency(summary.cashRevenue)} ฿`,
      icon: Banknote,
      iconColor: "text-green-600",
      iconBackground: "bg-green-50",
    },
    {
      title: "ยอดขาย QR Payment",
      value: `${formatCurrency(summary.qrRevenue)} ฿`,
      icon: QrCode,
      iconColor: "text-purple-600",
      iconBackground: "bg-purple-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <SummaryCard
          key={card.title}
          {...card}
        />
      ))}
    </div>
  );
};

export default ReportSummary;