import "dotenv/config";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";

import { prisma } from "../src/config/prisma.js";

const createdMerchantSessionIds = [];
const BASE_URL = process.env.TEST_AUTH_URL || "http://localhost:3001/api/auth";

async function login(merchantCode) {
  const merchantResponse = await fetch(`${BASE_URL}/merchant/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      code: merchantCode,
      password: process.env.SEED_MERCHANT_PASSWORD,
    }),
  });

  assert.equal(merchantResponse.status, 200);

  const merchant = await merchantResponse.json();
  createdMerchantSessionIds.push(merchant.data.merchantSession.id);

  const userResponse = await fetch(`${BASE_URL}/user/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${merchant.data.token}`,
    },
    body: JSON.stringify({
      email: "john@example.com",
      password: process.env.SEED_USER_PASSWORD,
    }),
  });

  assert.equal(userResponse.status, 200);

  const user = await userResponse.json();

  return user.data;
}

async function testSession(merchantCode) {
  const result = await login(merchantCode);

  const decoded = jwt.verify(result.token, process.env.JWT_USER_SECRET, {
    algorithms: ["HS256"],
  });

  assert.equal(decoded.tokenType, "user");
  assert.ok(decoded.sessionId);

  const session = await prisma.session.findUnique({
    where: {
      id: decoded.sessionId,
    },
  });

  assert.ok(session);

  assert.equal(session.merchantId, result.merchant.id);

  assert.equal(session.userId, result.user.id);

  assert.equal(session.id, result.session.id);

  assert.equal(session.merchantId, decoded.merchantId);
  assert.equal(session.merchantSessionId, decoded.merchantSessionId);
  assert.equal(session.merchantSessionId, result.merchantSession.id);

  assert.equal(session.userId, decoded.userId);

  assert.equal(session.revokedAt, null);

  assert.ok(session.expiresAt.getTime() > Date.now());

  assert.equal(session.expiresAt.getTime(), decoded.exp * 1000);

  console.log(`[PASS] ${merchantCode} session created`);

  console.log({
    sessionId: session.id,
    merchant: result.merchant.name,
    email: result.user.email,
    role: result.user.role.name,
    expiresAt: session.expiresAt,
    revokedAt: session.revokedAt,
  });

  return session;
}

async function main() {
  const coffee = await testSession("PPOS-COFFEE");
  const mart = await testSession("PPOS-MART");

  assert.notEqual(coffee.id, mart.id);
  assert.notEqual(coffee.merchantId, mart.merchantId);
  assert.notEqual(coffee.userId, mart.userId);

  console.log("[PASS] Separate merchant sessions");

  const secondCoffee = await testSession("PPOS-COFFEE");

  assert.equal(coffee.userId, secondCoffee.userId);
  assert.notEqual(coffee.id, secondCoffee.id);

  console.log("[PASS] Multiple sessions for same user");

  console.log("\nAll session creation tests passed!");
}

await main()
  .catch((error) => {
    console.error("Test failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      await prisma.session.deleteMany({ where: { merchantSessionId: { in: createdMerchantSessionIds } } });
      await prisma.merchantSession.deleteMany({ where: { id: { in: createdMerchantSessionIds } } });
    } finally { await prisma.$disconnect(); }
  });
