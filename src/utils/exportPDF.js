import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";

import { formatCurrency } from "./formatCurrency";
import { getDatabase } from "../mocks/mockDatabase";
import { PERMISSIONS } from "../config/permission";
import { requireAllPermissions } from "./authorizationUtils";

const exportPDF = ({ report, filters }) => {
  requireAllPermissions(getDatabase(), [
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
  ]);
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Header
  doc.setFontSize(24);
  doc.setTextColor(255, 107, 107);

  doc.text("PPOS", 14, 20);

  doc.setTextColor(30, 30, 30);
  doc.setFontSize(16);

  doc.text("Sales Report", 14, 30);

  doc.setFontSize(10);

  doc.text(`Period: ${filters.startDate} - ${filters.endDate}`, 14, 38);

  // Summary Table
  autoTable(doc, {
    startY: 45,

    head: [["Summary", "Value"]],

    body: [
      ["Total Revenue", `${formatCurrency(report.summary.totalRevenue)} THB`],
      ["Total Orders", String(report.summary.totalOrders)],
      ["Cash Revenue", `${formatCurrency(report.summary.cashRevenue)} THB`],
      ["QR Revenue", `${formatCurrency(report.summary.qrRevenue)} THB`],
      ["Total Discount", `${formatCurrency(report.summary.totalDiscount)} THB`],
      [
        "Average Order Value",
        `${formatCurrency(report.summary.averageOrderValue)} THB`,
      ],
    ],

    headStyles: {
      fillColor: [255, 107, 107],
    },

    columnStyles: {
      1: { halign: "right" },
    },
  });

  // Daily Sales
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 12,

    head: [["Date", "Orders", "Revenue (THB)"]],

    body: report.dailySales.map((item) => [
      item.date,
      String(item.orders),
      formatCurrency(item.revenue),
    ]),

    headStyles: {
      fillColor: [255, 107, 107],
    },

    columnStyles: {
      1: { halign: "right" },
      2: { halign: "right" },
    },
  });

  // Order Details
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 12,

    head: [["Order No.", "Method", "Discount", "Total"]],

    body: report.orders.map((order) => [
      order.orderNo,
      order.payment?.method ?? "-",
      formatCurrency(order.discount),
      formatCurrency(order.total),
    ]),

    headStyles: {
      fillColor: [255, 107, 107],
    },

    columnStyles: {
      2: { halign: "right" },
      3: { halign: "right" },
    },
  });

  // Page Numbers
  const pageCount = doc.getNumberOfPages();

  for (let page = 1; page <= pageCount; page++) {
    doc.setPage(page);

    doc.setFontSize(9);

    doc.setTextColor(150);

    doc.text(`Page ${page} / ${pageCount}`, 196, 287, { align: "right" });
  }

  doc.save(`PPOS-Report-${filters.startDate}-${filters.endDate}.pdf`);
};

export { exportPDF };
