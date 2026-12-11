import { formatCurrency } from "./formatCurrency";
import { formatDateTime } from "./formatDate";
import { mergeSettings } from "./settingUtils";
import { getDatabase } from "../mocks/mockDatabase";
import { PERMISSIONS } from "../config/permission";
import { requirePermission } from "./authorizationUtils";

const escapeHtml = (value = "") => {
  return String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[char],
  );
};

const printReceipt = (order, settings) => {
  const database = getDatabase();

  requirePermission(database, PERMISSIONS.ORDERS_PRINT);

  if (!order || order.status !== "PAID") {
    throw new Error("ไม่สามารถพิมพ์ใบเสร็จรายการนี้ได้");
  }

  const { store, receipt } = mergeSettings(settings);

  const paperSize = receipt.paperSize === "58" ? 58 : 80;

  const printWindow = window.open("", "_blank", "width=420,height=700");

  if (!printWindow) {
    throw new Error("กรุณาอนุญาต Popup เพื่อพิมพ์ใบเสร็จ");
  }

  const items = order.items
    .map(
      (item) => `
        <div class="item">
          <div class="row">
            <span>${escapeHtml(item.name)}</span>

            <span>
              ${formatCurrency(item.total)}
            </span>
          </div>

          <div class="muted">
            ${escapeHtml(item.quantity)}
            x
            ${formatCurrency(item.price)}
          </div>
        </div>
      `,
    )
    .join("");

  const paymentLabel =
    order.payment?.method === "CASH" ? "เงินสด" : "QR Payment";

  const html = `
    <!DOCTYPE html>
    <html lang="th">
      <head>
        <meta charset="UTF-8" />

        <title>
          Receipt ${escapeHtml(order.orderNo)}
        </title>

        <style>
          @page {
            margin: 2mm;
          }

          * {
            box-sizing: border-box;
          }

          body {
            width: ${paperSize - 6}mm;
            margin: 0 auto;
            padding: 2mm;
            font-family: Arial, sans-serif;
            font-size: 11px;
            color: #000;
          }

          h1 {
            font-size: 18px;
            margin: 0 0 8px;
          }

          p {
            margin: 4px 0;
          }

          .center {
            text-align: center;
          }

          .row {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 8px;
            margin: 5px 0;
          }

          .row span:first-child {
            min-width: 0;
            overflow-wrap: anywhere;
          }

          .row span:last-child {
            flex-shrink: 0;
          }

          .divider {
            border-top: 1px dashed #000;
            margin: 10px 0;
          }

          .item {
            margin: 8px 0;
            break-inside: avoid;
          }

          .muted {
            font-size: 10px;
          }

          .total {
            font-size: 15px;
            font-weight: bold;
          }

          .multiline {
            white-space: pre-wrap;
            overflow-wrap: anywhere;
          }
        </style>
      </head>

      <body>
        <header class="center">
          <h1>${escapeHtml(store.name)}</h1>

          ${
            receipt.showStoreAddress && store.address
              ? `<p class="multiline">${escapeHtml(store.address)}</p>`
              : ""
          }

          ${
            receipt.showStorePhone && store.phone
              ? `<p>Tel: ${escapeHtml(store.phone)}</p>`
              : ""
          }

          ${
            receipt.showTaxId && store.taxId
              ? `<p>Tax ID: ${escapeHtml(store.taxId)}</p>`
              : ""
          }

          <p><strong>ใบเสร็จรับเงิน</strong></p>
          <p>RECEIPT</p>
        </header>

        <div class="divider"></div>

        <p>
          Order: ${escapeHtml(order.orderNo)}
        </p>

        <p>
          Date: ${escapeHtml(formatDateTime(order.paidAt))}
        </p>

        ${
          receipt.showCashier
            ? `<p>Cashier: ${escapeHtml(order.cashier)}</p>`
            : ""
        }

        <div class="divider"></div>

        ${items}

        <div class="divider"></div>

        <div class="row">
          <span>ยอดรวม</span>
          <span>${formatCurrency(order.subtotal)}</span>
        </div>

        <div class="row">
          <span>ส่วนลด</span>
          <span>-${formatCurrency(order.discount)}</span>
        </div>

        <div class="row total">
          <span>ยอดสุทธิ</span>
          <span>${formatCurrency(order.total)}</span>
        </div>

        <div class="divider"></div>

        <div class="row">
          <span>ชำระด้วย</span>
          <span>${paymentLabel}</span>
        </div>

        ${
          order.payment?.method === "CASH"
            ? `
              <div class="row">
                <span>รับเงิน</span>
                <span>
                  ${formatCurrency(order.payment.receivedAmount)}
                </span>
              </div>

              <div class="row">
                <span>เงินทอน</span>
                <span>
                  ${formatCurrency(order.payment.change)}
                </span>
              </div>
            `
            : ""
        }

        <div class="divider"></div>

        <footer class="center">
          <p class="multiline">
            ${escapeHtml(receipt.footer)}
          </p>

          <p class="muted">
            Powered by PPOS
          </p>
        </footer>
      </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();

  printWindow.addEventListener("afterprint", () => printWindow.close(), {
    once: true,
  });

  printWindow.focus();
  printWindow.print();
};

export { printReceipt };
