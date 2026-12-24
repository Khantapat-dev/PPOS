import "dotenv/config";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../src/config/prisma.js";

const BASE = process.env.TEST_AUTH_URL || "http://localhost:3001/api/auth";
const password = "test-" + randomUUID();
const suffix = randomUUID().slice(0, 12);
const merchantIds = [];
let checks = 0;

async function request(path, method, body, token, expected = 200) {
  const response = await fetch(BASE + path, {
    method, headers: { "Content-Type": "application/json", ...(token ? { Authorization: "Bearer " + token } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const result = await response.json();
  if (expected !== null) {
    assert.equal(response.status, expected, method + " " + path + ": " + JSON.stringify(result));
    assert.equal(result.success, expected < 400);
    checks++;
  }
  return { status: response.status, data: result.data };
}
async function fixture(tag) {
  const hash = await bcrypt.hash(password, 4);
  const merchant = await prisma.merchant.create({ data: { code: "SHIFT-" + tag + "-" + suffix, name: "Shift test " + tag, passwordHash: hash } });
  merchantIds.push(merchant.id);
  const admin = await prisma.role.create({ data: { merchantId: merchant.id, name: "ADMIN", permissions: ["*"] } });
  const cashier = await prisma.role.create({ data: { merchantId: merchant.id, name: "CASHIER", permissions: ["PRODUCT_VIEW"] } });
  const first = await prisma.user.create({ data: { merchantId: merchant.id, roleId: tag === "A" ? admin.id : cashier.id, email: "john@example.com", passwordHash: hash } });
  const second = await prisma.user.create({ data: { merchantId: merchant.id, roleId: cashier.id, email: "alice@example.com", passwordHash: hash } });
  return { merchant, first, second };
}
async function merchantLogin(f) {
  return (await request("/merchant/login", "POST", { code: f.merchant.code, password })).data;
}
async function userLogin(m, email = "john@example.com", pass = password, expected = 200) {
  return (await request("/user/login", "POST", { email, password: pass }, m.token, expected)).data;
}
const getUser = (u, status = 200) => request("/me", "GET", undefined, u.token, status);
const getMerchant = (m, status = 200) => request("/merchant/me", "GET", undefined, m.token, status);
const userLogout = (u, status = 200) => request("/logout", "POST", {}, u.token, status);
const merchantLogout = (m, status = 200, body = {}) => request("/merchant/logout", "POST", body, m.token, status);

try {
  const a = await fixture("A");
  const b = await fixture("B");
  const terminal = await merchantLogin(a);
  const independent = await merchantLogin(a);
  const otherMerchant = await merchantLogin(b);

  let merchantRow = await prisma.merchantSession.findUniqueOrThrow({ where: { id: terminal.merchantSession.id } });
  const merchantClaims = jwt.verify(terminal.token, process.env.JWT_MERCHANT_SECRET, { algorithms: ["HS256"] });
  assert.equal(terminal.expiresIn, 86400);
  assert.equal(merchantClaims.exp - merchantClaims.iat, 86400);
  assert.equal(merchantRow.expiresAt.getTime(), merchantClaims.exp * 1000);
  assert.equal(merchantClaims.merchantSessionId, terminal.merchantSession.id);
  assert.equal(merchantRow.revokedAt, null);
  assert.equal((await getMerchant(terminal)).data.merchant.id, a.merchant.id);
  await getUser(terminal, 401);
  await request("/merchant/me", "GET", undefined, undefined, 401);
  console.log("[PASS] Reusable merchant session created; merchant token cannot act as user");

  const morning = await userLogin(terminal);
  const separate = await userLogin(independent);
  const outside = await userLogin(otherMerchant);
  assert.equal(morning.user.id, a.first.id);
  assert.equal(morning.user.role.name, "ADMIN");
  assert.equal(outside.user.id, b.first.id);
  assert.equal(outside.user.role.name, "CASHIER");
  assert.notEqual(morning.user.id, outside.user.id);
  assert.equal(morning.merchantSession.id, terminal.merchantSession.id);
  await getMerchant(morning, 401);
  await merchantLogout(morning, 401);
  await userLogin(terminal, "john@example.com", "incorrect-password", 401);
  await getUser(morning);
  console.log("[PASS] Tenant-scoped users; wrong password does not revoke active operator");

  await userLogout(morning);
  await getUser(morning, 401);
  await getMerchant(terminal);
  const evening = await userLogin(terminal, "alice@example.com");
  assert.equal(evening.user.id, a.second.id);
  assert.equal(evening.user.role.name, "CASHIER");
  assert.equal(evening.merchantSession.id, morning.merchantSession.id);
  await getUser(evening);
  await getUser(separate);
  await getUser(outside);
  console.log("[PASS] Morning logout and evening login reuse same merchant session");

  const replacement = await userLogin(terminal);
  await getUser(evening, 401);
  await getUser(replacement);
  await getUser(separate);
  assert.ok((await prisma.session.findUniqueOrThrow({ where: { id: evening.session.id } })).revokedAt);
  console.log("[PASS] Successful login replaces operator only on this terminal");

  // Signed but inconsistent tenant or terminal claims must fail.
  const badMerchant = jwt.sign({ tokenType: "merchant", merchantId: a.merchant.id, merchantSessionId: otherMerchant.merchantSession.id }, process.env.JWT_MERCHANT_SECRET, { algorithm: "HS256", expiresIn: "10m" });
  await request("/merchant/me", "GET", undefined, badMerchant, 401);
  const badUser = jwt.sign({ tokenType: "user", merchantId: a.merchant.id, merchantSessionId: independent.merchantSession.id, userId: replacement.user.id, sessionId: replacement.session.id }, process.env.JWT_USER_SECRET, { algorithm: "HS256", expiresIn: "10m" });
  await request("/me", "GET", undefined, badUser, 401);
  const legacy = jwt.sign({ tokenType: "merchant", merchantId: a.merchant.id, challengeId: randomUUID() }, process.env.JWT_MERCHANT_SECRET, { algorithm: "HS256", expiresIn: "10m" });
  await request("/merchant/me", "GET", undefined, legacy, 401);
  await assert.rejects(prisma.session.create({ data: {
    merchantId: a.merchant.id, userId: a.first.id, merchantSessionId: otherMerchant.merchantSession.id, expiresAt: new Date(Date.now() + 60000), revokedAt: new Date(),
  } }), error => error.code === "P2003");
  console.log("[PASS] Cross-tenant/session claims and legacy merchant token rejected");

  // Merchant logout authenticates the target via token, not request body.
  await merchantLogout(terminal, 200, { merchantSessionId: independent.merchantSession.id, merchantId: b.merchant.id });
  await getMerchant(terminal, 401);
  await getUser(replacement, 401);
  await userLogin(terminal, "alice@example.com", password, 401);
  await merchantLogout(terminal, 401);
  await getUser(separate);
  await getUser(outside);
  merchantRow = await prisma.merchantSession.findUniqueOrThrow({ where: { id: terminal.merchantSession.id } });
  assert.ok(merchantRow.revokedAt);
  assert.ok((await prisma.session.findUniqueOrThrow({ where: { id: replacement.session.id } })).revokedAt);
  console.log("[PASS] Merchant logout revokes only its own terminal/operator");

  const expired = await merchantLogin(a);
  const shortExpiry = new Date(Math.floor(Date.now()/1000 + 55)*1000);
  await prisma.merchantSession.update({ where: { id: expired.merchantSession.id }, data: { expiresAt: shortExpiry } });
  const limited = await userLogin(expired);
  assert.ok(limited.expiresIn > 0 && limited.expiresIn <= 55);
  assert.equal(new Date(limited.session.expiresAt).getTime(), shortExpiry.getTime());
  await prisma.merchantSession.update({ where: { id: expired.merchantSession.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
  await getMerchant(expired, 401);
  await getUser(limited, 401);
  await userLogin(expired, "john@example.com", password, 401);
  console.log("[PASS] Parent expiry caps and invalidates user session");

  // A user-session expiry alone does not require merchant login again.
  const userExpired = await merchantLogin(a);
  const u = await userLogin(userExpired);
  await prisma.session.update({ where: { id: u.session.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
  await getUser(u, 401);
  await getMerchant(userExpired);
  await getUser(await userLogin(userExpired, "alice@example.com"));
  console.log("[PASS] User expiry preserves merchant session");

  // Multiple valid simultaneous logins must never leave two active operators.
  const race = await merchantLogin(a);
  const attempts = await Promise.all([userLogin(race, "john@example.com"), userLogin(race, "alice@example.com")]);
  const statuses = await Promise.all(attempts.map(x => request("/me", "GET", undefined, x.token, null)));
  assert.deepEqual(statuses.map(x => x.status).sort(), [200, 401]);
  assert.equal(await prisma.session.count({ where: { merchantSessionId: race.merchantSession.id, revokedAt: null } }), 1);
  console.log("[PASS] Concurrent login leaves exactly one active operator");

  // Race merchant close against login: either login loses or its token is immediately invalidated.
  const closing = await merchantLogin(a);
  const [loginRace, logoutRace] = await Promise.all([
    request("/user/login", "POST", { email: "john@example.com", password }, closing.token, null),
    merchantLogout(closing),
  ]);
  assert.equal(logoutRace.status, 200);
  assert.ok([200,401].includes(loginRace.status));
  if (loginRace.status === 200) await getUser(loginRace.data, 401);
  await getMerchant(closing, 401);
  assert.equal(await prisma.session.count({ where: { merchantSessionId: closing.merchantSession.id, revokedAt: null } }), 0);
  console.log("[PASS] Concurrent merchant close cannot leave valid operator");

  console.log(`All merchant session tests passed! (${checks} HTTP checks + database/concurrency assertions)`);
} finally {
  if (merchantIds.length) {
    const where = { merchantId: { in: merchantIds } };
    await prisma.session.deleteMany({ where });
    await prisma.merchantSession.deleteMany({ where });
    await prisma.user.deleteMany({ where });
    await prisma.role.deleteMany({ where });
    await prisma.merchant.deleteMany({ where: { id: { in: merchantIds } } });
  }
  await prisma.$disconnect();
}
