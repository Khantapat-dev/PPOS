import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import app from "../src/app.js";
import { prisma } from "../src/config/prisma.js";

const suffix = randomUUID().slice(0, 8);
const password = "test-" + randomUUID();
const merchantIds = [];
let server;
let base;
let passed = 0;
async function call(method, path, body, token, expected = 200) {
  const response = await fetch(base + path, {
    method, headers: { ...(token ? { Authorization: "Bearer " + token } : {}), "Content-Type": "application/json" },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
  const result = await response.json();
  assert.equal(response.status, expected, method + " " + path + ": " + JSON.stringify(result));
  assert.equal(result.success, expected < 400);
  passed++;
  return result.data;
}
async function fixture(tag, permissions) {
  const passwordHash = await bcrypt.hash(password, 4);
  const merchant = await prisma.merchant.create({ data: { code: "TEST-" + tag + "-" + suffix, name: "Test " + tag, passwordHash } });
  merchantIds.push(merchant.id);
  const role = await prisma.role.create({ data: { merchantId: merchant.id, name: tag, permissions } });
  await prisma.user.create({ data: { merchantId: merchant.id, roleId: role.id, email: "john@example.com", passwordHash } });
  const m = await call("POST", "/auth/merchant/login", { code: merchant.code, password });
  const u = await call("POST", "/auth/user/login", { email: "john@example.com", password }, m.token);
  return { merchant, role, token: u.token, code: merchant.code, user: u.user };
}
try {
  server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  base = "http://127.0.0.1:" + server.address().port + "/api";
  const admin = await fixture("ADMIN", ["*"]);
  const cashier = await fixture("CASHIER", ["PRODUCT_VIEW", "ORDER_VIEW", "ORDER_CREATE", "PAYMENT_CREATE"]);
  const other = await fixture("OTHER", ["*"]);
  const a = admin.token, b = other.token, c = cashier.token;
  await call("GET", "/products", undefined, undefined, 401);
  await call("GET", "/auth/me", undefined, a);
  const pending = await call("POST", "/auth/merchant/login", { code: admin.code, password });
  await call("POST", "/auth/merchant/logout", {}, pending.token);
  await call("POST", "/auth/user/login", { email: "john@example.com", password }, pending.token, 401);
  const cat = await call("POST", "/categories", { name: "Toys" }, a, 201);
  const catB = await call("POST", "/categories", { name: "Toys" }, b, 201);
  const body = { name: "Bear", categoryId: cat.id, price: 12.35, stock: 5, barcode: "00123" };
  await call("POST", "/products", body, c, 403);
  await call("POST", "/products", { ...body, categoryId: catB.id }, a, 404);
  await call("POST", "/products", { ...body, merchantId: other.merchant.id }, a, 400);
  const product = await call("POST", "/products", body, a, 201);
  assert.equal(product.price, 12.35);
  assert.equal(product.barcode, "00123");
  await call("POST", "/products", body, a, 409);
  const pB = await call("POST", "/products", { ...body, categoryId: catB.id }, b, 201);
  assert.equal((await call("GET", "/products?search=00123", undefined, a)).length, 1);
  await call("GET", "/products/" + pB.id, undefined, a, 404);
  await call("PATCH", "/products/" + pB.id, { price: 1 }, a, 404);
  await call("PATCH", "/products/" + product.id, { stock: 999 }, a, 400);
  await call("POST", "/inventory/adjust", { productId: pB.id, type: "IN", quantity: 1, reason: "cross-tenant" }, a, 404);
  const adjusted = await call("POST", "/inventory/adjust", { productId: product.id, type: "IN", quantity: 1, reason: "Restock" }, a);
  assert.equal(adjusted.stock, 6);
  const sale = { items: [{ productId: product.id, quantity: 1 }, { productId: product.id, quantity: 1 }], discount: 0.1, note: "Wholesale", customer: { name: "Customer A" }, requestId: randomUUID() };
  const order = await call("POST", "/orders", sale, a, 201);
  assert.equal(order.total, 24.6);
  assert.equal(order.status, "PENDING");
  assert.equal(order.items.length, 1);
  assert.equal(order.note, "Wholesale");
  assert.equal((await call("GET", "/products/" + product.id, undefined, a)).stock, 6);
  assert.equal((await call("POST", "/orders", sale, a, 201)).id, order.id);
  await call("GET", "/orders/" + order.id, undefined, b, 404);
  await call("POST", "/payments", { orderId: order.id, method: "CASH", receivedAmount: 30 }, b, 404);
  await call("POST", "/payments", { orderId: order.id, method: "CASH", receivedAmount: 10 }, a, 400);
  const paid = await call("POST", "/payments", { orderId: order.id, method: "CASH", receivedAmount: 30 }, a, 201);
  assert.equal(paid.status, "PAID");
  assert.equal(paid.payment.change, 5.4);
  await call("POST", "/payments", { orderId: order.id, method: "CASH", receivedAmount: 30 }, a, 201);
  assert.equal((await call("GET", "/products/" + product.id, undefined, a)).stock, 4);
  await call("PATCH", "/orders/" + paid.id + "/cancel", {}, a, 409);
  const cancelled = await call("POST", "/orders", { items: [{ productId: product.id, quantity: 1 }] }, a, 201);
  await call("PATCH", "/orders/" + cancelled.id + "/cancel", {}, a);
  await call("POST", "/payments", { orderId: cancelled.id, method: "QR" }, a, 409);
  const direct = { items: [{ productId: product.id, quantity: 3 }], method: "QR", requestId: randomUUID() };
  const qr = await call("POST", "/payments", direct, a, 201);
  assert.equal(qr.total, 37.05);
  assert.equal((await call("POST", "/payments", direct, a, 201)).id, qr.id);
  await call("POST", "/payments", { ...direct, items: [{ productId: product.id, quantity: 1 }] }, a, 409);
  await call("POST", "/payments", { ...direct, requestId: randomUUID() }, a, 409);
  assert.equal((await call("GET", "/products/" + product.id, undefined, a)).stock, 1);
  const report = await call("GET", "/reports/sales", undefined, a);
  assert.equal(report.summary.totalOrders, 2);
  assert.equal(report.summary.totalRevenue, 61.65);
  assert.equal((await call("GET", "/reports/sales", undefined, b)).summary.totalRevenue, 0);
  assert.equal((await call("GET", "/inventory/movements", undefined, a)).length, 4);
  // Multiple items: if the later product runs out, an earlier deduction must roll back.
  const second = await call("POST", "/products", { ...body, name: "Rabbit", barcode: "00002", stock: 1 }, a, 201);
  const [firstId, lastId] = [product.id, second.id].sort();
  const rollbackOrder = await call("POST", "/orders", { items: [{ productId: firstId, quantity: 1 }, { productId: lastId, quantity: 1 }] }, a, 201);
  await call("POST", "/inventory/adjust", { productId: lastId, type: "ADJUSTMENT", quantity: 0, reason: "Count correction" }, a);
  await call("POST", "/payments", { orderId: rollbackOrder.id, method: "CASH", receivedAmount: 100 }, a, 409);
  assert.equal((await call("GET", "/orders/" + rollbackOrder.id, undefined, a)).status, "PENDING");
  assert.equal((await call("GET", "/products/" + firstId, undefined, a)).stock, 1);
  await call("POST", "/inventory/adjust", { productId: lastId, type: "IN", quantity: 1, reason: "Restore test stock" }, a);
  await call("PATCH", "/orders/" + rollbackOrder.id + "/cancel", {}, a);
  if (process.env.PPOS_TEST_CONCURRENCY === "true") {
    const contest = await call("POST", "/products", { ...body, name: "Last unit", barcode: "00003", stock: 1 }, a, 201);
    const requests = [1, 2].map(() => fetch(base + "/payments", { method: "POST", headers: { Authorization: "Bearer " + a, "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ productId: contest.id, quantity: 1 }], method: "QR", requestId: randomUUID() }) }));
    const results = await Promise.all(requests);
    assert.deepEqual(results.map(r => r.status).sort(), [201, 409]);
    assert.equal((await call("GET", "/products/" + contest.id, undefined, a)).stock, 0);
    console.log("PASS: concurrent checkout for last unit");
  }
  await call("GET", "/reports/sales", undefined, c, 403);
  const settings = await call("PATCH", "/settings", { inventory: { lowStockThreshold: 7 }, payment: { enableQR: false } }, a);
  assert.equal(settings.inventory.lowStockThreshold, 7);
  assert.equal((await call("GET", "/settings", undefined, b)).inventory.lowStockThreshold, 5);
  await call("POST", "/payments", { ...direct, items: [{ productId: product.id, quantity: 1 }], requestId: randomUUID() }, a, 409);
  assert.equal((await call("GET", "/products/" + product.id, undefined, a)).stock, 1);
  await call("POST", "/users", { email: "worker@example.com", password, roleId: other.role.id }, a, 404);
  await call("POST", "/roles", { name: "Helper", permissions: ["PRODUCT_VIEW"] }, c, 403);
  const role = await call("POST", "/roles", { name: "Helper", permissions: ["PRODUCT_VIEW"] }, a, 201);
  const worker = await call("POST", "/users", { email: "worker@example.com", password, roleId: role.id }, a, 201);
  assert.equal("passwordHash" in worker, false);
  await call("PATCH", "/users/" + worker.id, { isActive: false }, a);
  await call("PATCH", "/users/" + admin.user.id, { isActive: false }, a, 409);
  await call("POST", "/auth/logout", {}, a);
  await call("GET", "/products", undefined, a, 401);
  await call("GET", "/products", undefined, b);
  console.log(`PASS: ${passed} HTTP assertions and domain invariants`);
} finally {
  if (server) await new Promise(resolve => server.close(resolve));
  const where = { merchantId: { in: merchantIds } };
  if (merchantIds.length) {
    for (const model of ["stockMovement", "payment", "orderItem", "order", "product", "category", "merchantSetting", "session", "merchantSession", "merchantLoginChallenge", "user", "role"]) await prisma[model].deleteMany({ where });
    await prisma.merchant.deleteMany({ where: { id: { in: merchantIds } } });
  }
  await prisma.$disconnect();
}
