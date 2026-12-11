import ExcelJS from "exceljs";

import { formatDateTime } from "./formatDate";

import { getDatabase } from "../mocks/mockDatabase";
import { PERMISSIONS } from "../config/permission";
import { requireAllPermissions } from "./authorizationUtils";
const exportExcel = async ({ report, products, filters }) => {
  requireAllPermissions(getDatabase(), [
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
  ]);
  const workbook = new ExcelJS.Workbook();

  workbook.creator = "PPOS";
  workbook.created = new Date();

  const createSheet = (name, columns) => {
    const sheet = workbook.addWorksheet(name);

    sheet.columns = columns;

    sheet.views = [
      {
        state: "frozen",
        ySplit: 1,
      },
    ];

    const header = sheet.getRow(1);

    header.height = 28;

    header.eachCell((cell) => {
      cell.font = {
        bold: true,
        color: { argb: "FFFFFFFF" },
      };

      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFFF6B6B" },
      };

      cell.alignment = {
        vertical: "middle",
        horizontal: "center",
      };
    });

    return sheet;
  };

  // Summary Sheet
  const summarySheet = createSheet("Summary", [
    {
      header: "รายการ",
      key: "label",
      width: 35,
    },
    {
      header: "ข้อมูล",
      key: "value",
      width: 25,
    },
  ]);

  summarySheet.addRows([
    {
      label: "วันที่เริ่มต้น",
      value: filters.startDate,
    },
    {
      label: "วันที่สิ้นสุด",
      value: filters.endDate,
    },
    {
      label: "ยอดขายทั้งหมด",
      value: report.summary.totalRevenue,
    },
    {
      label: "จำนวนบิล",
      value: report.summary.totalOrders,
    },
    {
      label: "ยอดขายเงินสด",
      value: report.summary.cashRevenue,
    },
    {
      label: "ยอดขาย QR",
      value: report.summary.qrRevenue,
    },
    {
      label: "ส่วนลดทั้งหมด",
      value: report.summary.totalDiscount,
    },
    {
      label: "ยอดเฉลี่ยต่อบิล",
      value: report.summary.averageOrderValue,
    },
  ]);

  [4, 6, 7, 8, 9].forEach((rowNumber) => {
    summarySheet.getCell(`B${rowNumber}`).numFmt = "#,##0.00";
  });

  // Daily Sales Sheet
  const dailySheet = createSheet("Daily Sales", [
    {
      header: "วันที่",
      key: "date",
      width: 20,
    },
    {
      header: "จำนวนบิล",
      key: "orders",
      width: 18,
    },
    {
      header: "ยอดขาย",
      key: "revenue",
      width: 22,
    },
  ]);

  dailySheet.addRows(report.dailySales);

  dailySheet.getColumn("revenue").numFmt = "#,##0.00";

  // Orders Sheet
  const orderSheet = createSheet("Orders", [
    {
      header: "เลขที่รายการ",
      key: "orderNo",
      width: 22,
    },
    {
      header: "วันที่ชำระเงิน",
      key: "paidAt",
      width: 25,
    },
    {
      header: "พนักงาน",
      key: "cashier",
      width: 20,
    },
    {
      header: "ช่องทางชำระเงิน",
      key: "method",
      width: 22,
    },
    {
      header: "ยอดรวม",
      key: "subtotal",
      width: 18,
    },
    {
      header: "ส่วนลด",
      key: "discount",
      width: 18,
    },
    {
      header: "ยอดสุทธิ",
      key: "total",
      width: 18,
    },
  ]);

  orderSheet.addRows(
    report.orders.map((order) => ({
      orderNo: order.orderNo,
      paidAt: formatDateTime(order.paidAt),
      cashier: order.cashier,
      method: order.payment?.method,
      subtotal: order.subtotal,
      discount: order.discount,
      total: order.total,
    })),
  );

  ["subtotal", "discount", "total"].forEach((key) => {
    orderSheet.getColumn(key).numFmt = "#,##0.00";
  });

  // Best Sellers Sheet
  const productSheet = createSheet("Best Sellers", [
    {
      header: "สินค้า",
      key: "name",
      width: 40,
    },
    {
      header: "จำนวนที่ขายได้",
      key: "quantity",
      width: 20,
    },
    {
      header: "ยอดก่อนหักส่วนลด",
      key: "grossRevenue",
      width: 25,
    },
  ]);

  productSheet.addRows(products);

  productSheet.getColumn("grossRevenue").numFmt = "#,##0.00";

  // Download File
  const buffer = await workbook.xlsx.writeBuffer();

  requireAllPermissions(getDatabase(), [
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
  ]);

  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;

  link.download = `PPOS-Report-${filters.startDate}-${filters.endDate}.xlsx`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export { exportExcel };
