import { prisma } from "../../config/prisma.js";
import { dateKey, dateRange, dayStart } from "../../lib/dates.js";
import { fromCents } from "../../lib/validation.js";
import { HttpError } from "../../lib/http.js";
import { includeOrder, orderDto } from "../orders/order.service.js";

export function aggregateSales(orders, startDate, endDate) {
  const daily = new Map();
  for (
    let t = dayStart(startDate).getTime();
    t <= dayStart(endDate).getTime();
    t += 86400000
  ) {
    const date = dateKey(new Date(t));
    daily.set(date, { date, cents: 0, orders: 0 });
  }
  const methods = new Map([
    ["CASH", { name: "เงินสด", cents: 0, orders: 0 }],
    ["QR", { name: "QR Payment", cents: 0, orders: 0 }],
  ]);
  const products = new Map();
  let revenue = 0,
    discount = 0;
  for (const order of orders) {
    revenue += order.totalCents;
    discount += order.discountCents;
    const day = daily.get(dateKey(order.paidAt));
    if (day) {
      day.cents += order.totalCents;
      day.orders++;
    }
    const method = methods.get(order.payment?.method);
    if (method) {
      method.cents += order.totalCents;
      method.orders++;
    }
    for (const item of order.items) {
      const value = products.get(item.productId) ?? {
        productId: item.productId,
        name: item.name,
        quantity: 0,
        cents: 0,
      };
      value.quantity += item.quantity;
      value.cents += item.totalCents;
      products.set(item.productId, value);
    }
  }
  const toRevenue = ({ cents, ...rest }) => ({
    ...rest,
    revenue: fromCents(cents),
  });
  return {
    summary: {
      totalRevenue: fromCents(revenue),
      totalOrders: orders.length,
      totalDiscount: fromCents(discount),
      averageOrderValue: orders.length
        ? fromCents(Math.round(revenue / orders.length))
        : 0,
      cashRevenue: fromCents(methods.get("CASH").cents),
      qrRevenue: fromCents(methods.get("QR").cents),
    },
    paymentMethods: [...methods].map(([method, value]) => ({
      method,
      ...toRevenue(value),
    })),
    dailySales: [...daily.values()].map(toRevenue),
    topProducts: [...products.values()]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10)
      .map(toRevenue),
    orders: orders.map(orderDto),
  };
}

export async function getSalesReport(
  merchantId,
  startDate = dateKey(),
  endDate = dateKey(),
) {
  const days = (dayStart(endDate) - dayStart(startDate)) / 86400000;
  if (days < 0 || days > 365)
    throw new HttpError(400, "Report range must be 1–366 days");
  const rows = await prisma.order.findMany({
    where: {
      merchantId,
      status: "PAID",
      paidAt: dateRange(startDate, endDate),
    },
    include: includeOrder,
    orderBy: [{ paidAt: "asc" }, { id: "asc" }],
    take: 10001,
  });
  if (rows.length > 10000)
    throw new HttpError(400, "Too many orders; select a shorter date range");
  const report = aggregateSales(rows, startDate, endDate);

  // ดึงรูปภาพของสินค้าขายดี
  const products = await prisma.product.findMany({
    where: {
      merchantId,
      id: {
        in: report.topProducts.map((product) => product.productId),
      },
    },

    select: {
      id: true,
      image: true,
    },
  });

  const imageMap = new Map(
    products.map((product) => [product.id, product.image]),
  );

  return {
    ...report,

    topProducts: report.topProducts.map((product) => ({
      ...product,
      image: imageMap.get(product.productId) ?? "",
    })),
  };
}
