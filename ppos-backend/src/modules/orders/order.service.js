import { createHash, randomUUID } from "node:crypto";
import { prisma } from "../../config/prisma.js";
import { serializable } from "../../lib/transaction.js";
import { HttpError, notFound } from "../../lib/http.js";
import { fromCents, toCents } from "../../lib/validation.js";
import { dateKey, dateRange } from "../../lib/dates.js";
import {
  calculateOrder,
  calculatePayment,
  consolidateItems,
} from "./order.domain.js";

export const includeOrder = {
  items: { orderBy: { id: "asc" } },
  payment: true,
};
const orderKey = (merchantId, id) => ({ merchantId_id: { merchantId, id } });
export function orderDto(order) {
  const {
    subtotalCents,
    discountCents,
    totalCents,
    customerName,
    customerPhone,
    items,
    payment,
    requestHash,
    ...rest
  } = order;
  return {
    ...rest,
    subtotal: fromCents(subtotalCents),
    discount: fromCents(discountCents),
    total: fromCents(totalCents),
    customer:
      customerName || customerPhone
        ? { name: customerName ?? "", phone: customerPhone ?? "" }
        : null,
    items: items.map(({ priceCents, totalCents, ...item }) => ({
      ...item,
      price: fromCents(priceCents),
      total: fromCents(totalCents),
      subtotal: fromCents(totalCents),
    })),
    payment: payment
      ? {
          id: payment.id,
          method: payment.method,
          amount: fromCents(payment.amountCents),
          receivedAmount: fromCents(payment.receivedCents),
          change: fromCents(payment.changeCents),
          paidAt: payment.paidAt,
        }
      : null,
  };
}

function requestHash(body, mode) {
  const normalized = {
    mode,
    items: consolidateItems(body.items),
    discount: body.discount,
    note: body.note,
    customer: {
      name: body.customer?.name || null,
      phone: body.customer?.phone || null,
    },
    method: body.method,
    receivedAmount: body.receivedAmount,
  };
  return createHash("sha256").update(JSON.stringify(normalized)).digest("hex");
}

async function lookupRetry(db, auth, body, mode) {
  if (!body.requestId) return null;
  const existing = await db.order.findUnique({
    where: {
      merchantId_requestId: {
        merchantId: auth.merchantId,
        requestId: body.requestId,
      },
    },
    include: includeOrder,
  });
  if (!existing) return null;
  if (
    existing.userId !== auth.userId ||
    existing.requestHash !== requestHash(body, mode)
  )
    throw new HttpError(409, "Request ID already used");
  return existing;
}

async function buildOrder(tx, auth, body, mode) {
  const { merchantId, userId } = auth;
  const products = await tx.product.findMany({
    where: { merchantId, id: { in: body.items.map((item) => item.productId) } },
  });
  const { lines, ...totals } = calculateOrder(
    body.items,
    products,
    toCents(body.discount),
  );
  const order = await tx.order.create({
    data: {
      merchantId,
      userId,
      cashier: auth.displayName || "พนักงาน",
      orderNo:
        "PPOS-" +
        dateKey().replaceAll("-", "") +
        "-" +
        randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase(),
      ...totals,
      note: body.note,
      customerName: body.customer?.name || null,
      customerPhone: body.customer?.phone || null,
      requestId: body.requestId,
      requestHash: body.requestId ? requestHash(body, mode) : null,
    },
  });
  await tx.orderItem.createMany({
    data: lines.map((line) => ({ ...line, merchantId, orderId: order.id })),
  });
  return tx.order.findUniqueOrThrow({
    where: orderKey(merchantId, order.id),
    include: includeOrder,
  });
}

async function payOrder(tx, auth, order, body) {
  const { merchantId, userId } = auth;
  if (order.status !== "PENDING")
    throw new HttpError(409, "Order is not pending");
  const settings = await tx.merchantSetting.findUnique({
    where: { merchantId },
  });
  if (
    (body.method === "CASH" && settings?.data?.payment?.enableCash === false) ||
    (body.method === "QR" && settings?.data?.payment?.enableQR === false)
  )
    throw new HttpError(409, "Payment method disabled");
  const payment = calculatePayment(
    order.totalCents,
    body.method,
    body.receivedAmount === undefined
      ? undefined
      : toCents(body.receivedAmount),
  );
  const paidAt = new Date();
  const claim = await tx.order.updateMany({
    where: { merchantId, id: order.id, status: "PENDING" },
    data: { status: "PAID", paidAt },
  });
  if (claim.count !== 1) throw new HttpError(409, "Order is not pending");
  for (const item of [...order.items].sort((a, b) =>
    a.productId.localeCompare(b.productId),
  )) {
    const changed = await tx.product.updateMany({
      where: {
        merchantId,
        id: item.productId,
        isActive: true,
        stock: { gte: item.quantity },
      },
      data: { stock: { decrement: item.quantity } },
    });
    if (changed.count !== 1)
      throw new HttpError(
        409,
        "Insufficient stock or inactive product: " + item.name,
      );
    const product = await tx.product.findUniqueOrThrow({
      where: { merchantId_id: { merchantId, id: item.productId } },
    });
    await tx.stockMovement.create({
      data: {
        merchantId,
        userId,
        productId: item.productId,
        orderId: order.id,
        type: "SALE",
        beforeStock: product.stock + item.quantity,
        afterStock: product.stock,
        quantity: -item.quantity,
        reason: "Order " + order.orderNo,
      },
    });
  }
  await tx.payment.create({
    data: { merchantId, orderId: order.id, ...payment, paidAt },
  });
  return tx.order.findUniqueOrThrow({
    where: orderKey(merchantId, order.id),
    include: includeOrder,
  });
}

const checkoutRequestKey = (merchantId, requestId) => ({
  merchantId_requestId: {
    merchantId,
    requestId,
  },
});

async function checkoutTransaction(work) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await serializable(work);
    } catch (error) {
      if (error.code !== "P2002" || attempt >= 2) {
        throw error;
      }
    }
  }
}

async function withRequestRetry(auth, body, mode, work) {
  const order = await checkoutTransaction(async (tx) => {
    const previous = await lookupRetry(tx, auth, body, mode);

    if (previous) {
      return previous;
    }

    if (body.requestId) {
      const where = checkoutRequestKey(auth.merchantId, body.requestId);

      const request = await tx.checkoutRequest.findUnique({
        where,
      });

      if (request) {
        if (request.userId === auth.userId && request.abandoned) {
          throw new HttpError(409, "Checkout already abandoned");
        }

        throw new HttpError(409, "Request ID already used");
      }

      await tx.checkoutRequest.create({
        data: {
          merchantId: auth.merchantId,
          userId: auth.userId,
          requestId: body.requestId,
        },
      });
    }

    return work(tx);
  });

  return orderDto(order);
}

export function createOrder(auth, body) {
  return withRequestRetry(auth, body, "order", (tx) =>
    buildOrder(tx, auth, body, "order"),
  );
}

export function createPayment(auth, body) {
  return withRequestRetry(auth, body, "payment", async (tx) => {
    const order = body.orderId
      ? await tx.order.findUnique({
          where: orderKey(auth.merchantId, body.orderId),
          include: includeOrder,
        })
      : await buildOrder(tx, auth, body, "payment");
    if (!order) notFound("Order not found");
    // Retrying a committed payment on an existing pending bill is safe if details match.
    if (
      order.status === "PAID" &&
      body.orderId &&
      order.payment.method === body.method &&
      (body.method === "QR" ||
        order.payment.receivedCents === toCents(body.receivedAmount))
    )
      return order;
    return payOrder(tx, auth, order, body);
  });
}

export async function cancelOrder(merchantId, id) {
  return serializable(async (tx) => {
    const order = await tx.order.findUnique({
      where: orderKey(merchantId, id),
    });
    if (!order) notFound("Order not found");
    const result = await tx.order.updateMany({
      where: { merchantId, id, status: "PENDING" },
      data: { status: "CANCELLED", cancelledAt: new Date() },
    });
    if (result.count !== 1) throw new HttpError(409, "Order is not pending");
    return orderDto(
      await tx.order.findUniqueOrThrow({
        where: orderKey(merchantId, id),
        include: includeOrder,
      }),
    );
  });
}

export async function getOrderByRequestId(auth, requestId) {
  const order = await prisma.order.findFirst({
    where: {
      merchantId: auth.merchantId,
      userId: auth.userId,
      requestId,
    },
    include: includeOrder,
  });

  return order ? orderDto(order) : null;
}

export async function getOrder(merchantId, id) {
  const order = await prisma.order.findUnique({
    where: orderKey(merchantId, id),
    include: includeOrder,
  });
  if (!order) notFound("Order not found");
  return orderDto(order);
}

export async function listOrders(merchantId, filters) {
  const { status, search, startDate, endDate, limit, offset } = filters;
  const rows = await prisma.order.findMany({
    where: {
      merchantId,
      ...(status ? { status } : {}),
      ...(startDate || endDate
        ? { createdAt: dateRange(startDate, endDate) }
        : {}),
      ...(search
        ? {
            OR: [
              "orderNo",
              "cashier",
              "customerName",
              "customerPhone",
              "note",
            ].map((field) => ({
              [field]: { contains: search, mode: "insensitive" },
            })),
          }
        : {}),
    },
    include: includeOrder,
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: limit,
    skip: offset,
  });
  return rows.map(orderDto);
}

export async function abandonCheckout(auth, requestId) {
  const { merchantId, userId } = auth;

  return checkoutTransaction(async (tx) => {
    const where = checkoutRequestKey(merchantId, requestId);

    // ตรวจสอบว่ามีบิลถูกสร้างไปแล้วหรือไม่
    const order = await tx.order.findUnique({
      where,
      include: includeOrder,
    });

    if (order) {
      if (order.userId !== userId) {
        throw new HttpError(409, "Request ID already used");
      }

      return {
        status: "FOUND",
        order: orderDto(order),
      };
    }

    // ตรวจสอบ Request เดิม
    const request = await tx.checkoutRequest.findUnique({
      where,
    });

    if (request) {
      if (request.userId !== userId || !request.abandoned) {
        throw new HttpError(409, "Request ID already used");
      }
    } else {
      // ป้องกันไม่ให้ Request นี้กลับมาสร้างบิลอีก
      await tx.checkoutRequest.create({
        data: {
          merchantId,
          userId,
          requestId,
          abandoned: true,
        },
      });
    }

    return {
      status: "ABANDONED",
      order: null,
    };
  });
}
