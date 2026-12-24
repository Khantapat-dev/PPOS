import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import app from "../src/app.js";
import { prisma } from "../src/config/prisma.js";

const suffix = randomUUID().slice(0, 8);
const password = "test-" + randomUUID();
const merchantIds = [];
const server = app.listen(0, "127.0.0.1");
await new Promise(resolve => server.once("listening", resolve));
const base = "http://127.0.0.1:" + server.address().port + "/api";
let assertions = 0;

async function request(path, status, body, token, method) {
  const res = await fetch(base + path, {
    method: method ?? (body ? "POST" : "GET"),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const json = await res.json();
  assert.equal(res.status, status, JSON.stringify(json));
  assertions++;
  return json.data;
}

try {
  const body = {
    code: "EMAIL-A-" + suffix, name: "Email Test",
    merchantPassword: password, email: " John@Example.COM ",
    displayName: "John", adminPassword: password,
  };
  const a = await request("/auth/merchant/register", 201, body);
  merchantIds.push(a.merchant.id);
  assert.equal(a.user.email, "john@example.com");
  assert(!("passwordHash" in a.user));
  const b = await request("/auth/merchant/register", 201, { ...body, code: "EMAIL-B-" + suffix });
  merchantIds.push(b.merchant.id);
  assert.notEqual(a.user.id, b.user.id);
  await request("/auth/merchant/register", 409, body);
  await request("/auth/merchant/register", 400, { ...body, email: "not-an-email", code: "BAD-" + suffix });
  console.log("[PASS] Registration validates, normalizes and scopes email");

  const merchantA = await request("/auth/merchant/login", 200, { code: a.merchant.code, password });
  const merchantB = await request("/auth/merchant/login", 200, { code: b.merchant.code, password });
  await request("/auth/user/login", 400, { username: "john", password }, merchantA.token);
  const loginA = await request("/auth/user/login", 200, { email: "JOHN@example.com", password }, merchantA.token);
  const loginB = await request("/auth/user/login", 200, { email: "john@example.com", password }, merchantB.token);
  assert.equal(loginA.user.id, a.user.id);
  assert.equal(loginB.user.id, b.user.id);
  assert.equal((await request("/auth/me", 200, null, loginA.token)).user.email, "john@example.com");
  console.log("[PASS] Login uses normalized email inside the active merchant");

  const roles = await request("/roles", 200, null, loginA.token);
  const roleId = roles.find(r => r.name === "CASHIER").id;
  const staffBody = { email: "cashier@example.com", displayName: "Cashier", password, roleId };
  const staff = await request("/users", 201, staffBody, loginA.token);
  await request("/users", 409, { ...staffBody, email: "CASHIER@example.com" }, loginA.token);
  await request("/users", 409, { ...staffBody, email: "John@example.com" }, loginA.token);
  await request("/users", 400, { ...staffBody, email: "invalid" }, loginA.token);
  const staffMerchant = await request("/auth/merchant/login", 200, { code: a.merchant.code, password });
  const staffLogin = await request("/auth/user/login", 200, { email: staff.email, password }, staffMerchant.token);
  await request("/users", 403, null, staffLogin.token);
  await request("/users/" + staff.id, 200, { email: "new-cashier@example.com" }, loginA.token, "PATCH");
  await request("/auth/me", 401, null, staffLogin.token);
  await request("/auth/user/login", 401, { email: staff.email, password }, staffMerchant.token);
  const renamed = await request("/auth/user/login", 200, { email: "NEW-CASHIER@example.com", password }, staffMerchant.token);
  assert.equal(renamed.user.id, staff.id);
  await request("/auth/user/login", 401, { email: renamed.user.email, password }, merchantB.token);
  console.log("[PASS] User API rejects same-merchant duplicates, revokes sessions after email change and isolates merchants");

  console.log("PASS: " + assertions + " HTTP assertions and email invariants");
} finally {
  await new Promise(resolve => server.close(resolve));
  if (merchantIds.length) {
    const where = { merchantId: { in: merchantIds } };
    for (const model of ["session", "merchantSession", "user", "role"]) {
      await prisma[model].deleteMany({ where });
    }
    await prisma.merchant.deleteMany({ where: { id: { in: merchantIds } } });
  }
  await prisma.$disconnect();
}
