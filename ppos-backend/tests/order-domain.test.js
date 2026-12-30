import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateOrder,
  calculatePayment,
  consolidateItems,
} from "../src/modules/orders/order.domain.js";
import {
  createOrderSchema,
  paymentSchema,
} from "../src/modules/orders/order.schema.js";
import { dateKey, dateRange } from "../src/lib/dates.js";
import { randomUUID } from "node:crypto";

const productId = randomUUID();
const product = {
  id: productId,
  name: "Toy",
  priceCents: 1235,
  stock: 10,
  isActive: true,
};
const line = (quantity) => ({ productId, quantity });
test("duplicate items consolidate before stock check", () => {
  assert.deepEqual(consolidateItems([line(2), line(3)]), [line(5)]);
  assert.throws(
    () => calculateOrder([line(6), line(5)], [product], 0),
    /Insufficient stock/,
  );
});
test("compute prices in integer satang", () => {
  const result = calculateOrder([line(2)], [product], 10);
  assert.equal(result.subtotalCents, 2470);
  assert.equal(result.totalCents, 2460);
  assert.equal(
    calculatePayment(result.totalCents, "CASH", 3000).changeCents,
    540,
  );
});
test("reject discount larger than subtotal", () =>
  assert.throws(() => calculateOrder([line(1)], [product], 1236), /Discount/));
test("reject missing and inactive products", () => {
  assert.throws(() => calculateOrder([line(1)], [], 0), /Product/);
  assert.throws(
    () => calculateOrder([line(1)], [{ ...product, isActive: false }], 0),
    /Product/,
  );
});
test("reject overflow", () =>
  assert.throws(
    () =>
      calculateOrder([line(10)], [{ ...product, priceCents: 2000000000 }], 0),
    /Invalid order amount/,
  ));
test("cash needs enough received money", () => {
  assert.throws(() => calculatePayment(100, "CASH", 99), /Insufficient/);
  assert.throws(() => calculatePayment(100, "CASH"), /Insufficient/);
});
test("QR payment uses computed total", () =>
  assert.deepEqual(calculatePayment(100, "QR", 500), {
    method: "QR",
    amountCents: 100,
    receivedCents: 100,
    changeCents: 0,
  }));
test("order rejects tenant ID and client-defined prices", () => {
  assert.equal(
    createOrderSchema.safeParse({ items: [line(1)], merchantId: randomUUID() })
      .success,
    false,
  );
  assert.equal(
    createOrderSchema.safeParse({ items: [{ ...line(1), price: 1 }] }).success,
    false,
  );
});
test("direct payment requires request ID", () => {
  assert.equal(
    paymentSchema.safeParse({ items: [line(1)], method: "QR" }).success,
    false,
  );
  assert.equal(
    paymentSchema.safeParse({
      items: [line(1)],
      method: "QR",
      requestId: randomUUID(),
    }).success,
    true,
  );
});
test("cash needs receivedAmount and two decimal places", () => {
  assert.equal(
    paymentSchema.safeParse({ orderId: randomUUID(), method: "CASH" }).success,
    false,
  );
  assert.equal(
    paymentSchema.safeParse({
      orderId: randomUUID(),
      method: "CASH",
      receivedAmount: 1.005,
    }).success,
    false,
  );
});
test("Thai business day boundaries are half-open", () => {
  assert.equal(dateKey(new Date("2026-12-21T17:00:00Z")), "2026-12-22");
  const range = dateRange("2026-12-22", "2026-12-22");
  assert.equal(range.gte.toISOString(), "2026-12-21T17:00:00.000Z");
  assert.equal(range.lt.toISOString(), "2026-12-22T17:00:00.000Z");
});
test("accept matching expected price", () => {
  const result = calculateOrder(
    [{ ...line(2), expectedUnitPrice: 12.35 }],
    [product],
    0,
  );

  assert.equal(result.totalCents, 2470);
});

test("reject stale expected price", () => {
  assert.throws(
    () => calculateOrder([{ ...line(1), expectedUnitPrice: 10 }], [product], 0),
    /Price changed/,
  );
});

test("reject conflicting expected prices on duplicate items", () => {
  assert.throws(
    () =>
      consolidateItems([
        { ...line(1), expectedUnitPrice: 12.35 },
        { ...line(2), expectedUnitPrice: 10 },
      ]),
    /Conflicting expected prices/,
  );
});

test("validate expected price on order and payment", () => {
  const items = [{ ...line(1), expectedUnitPrice: 12.35 }];

  assert.equal(createOrderSchema.safeParse({ items }).success, true);

  assert.equal(
    paymentSchema.safeParse({
      items,
      method: "QR",
      requestId: randomUUID(),
    }).success,
    true,
  );

  assert.equal(
    createOrderSchema.safeParse({
      items: [{ ...line(1), expectedUnitPrice: -1 }],
    }).success,
    false,
  );
});
