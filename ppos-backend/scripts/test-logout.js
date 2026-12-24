import "dotenv/config";
import assert from "node:assert/strict";

import { prisma } from "../src/config/prisma.js";

const BASE_URL = process.env.TEST_AUTH_URL || "http://localhost:3001/api/auth";

const createdSessionIds = [];
const createdMerchantSessionIds = [];

async function request(path, method, body, token) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  return {
    status: response.status,
    body: await response.json(),
  };
}

async function login(merchantCode) {
  const merchant = await request("/merchant/login", "POST", {
    code: merchantCode,
    password: process.env.SEED_MERCHANT_PASSWORD,
  });

  assert.equal(merchant.status, 200);
  createdMerchantSessionIds.push(merchant.body.data.merchantSession.id);

  const user = await request(
    "/user/login",
    "POST",
    {
      email: "john@example.com",
      password: process.env.SEED_USER_PASSWORD,
    },
    merchant.body.data.token,
  );

  assert.equal(user.status, 200);

  createdSessionIds.push(user.body.data.session.id);

  return {
    ...user.body.data,
    merchantToken: merchant.body.data.token,
  };
}

async function testRequest(name, path, method, token, expectedStatus, body) {
  const result = await request(path, method, body, token);

  assert.equal(result.status, expectedStatus, name);

  console.log(`[PASS] ${name}: ${result.status}`);

  return result;
}

async function main() {
  // Create three independent sessions
  const coffeeA = await login("PPOS-COFFEE");
  const coffeeB = await login("PPOS-COFFEE");
  const mart = await login("PPOS-MART");

  assert.equal(coffeeA.user.id, coffeeB.user.id);
  assert.notEqual(coffeeA.session.id, coffeeB.session.id);

  // Case 1: No token
  await testRequest("Logout without token", "/logout", "POST", undefined, 401);

  // Case 2: Merchant token
  await testRequest(
    "Logout with merchant token",
    "/logout",
    "POST",
    coffeeA.merchantToken,
    401,
  );

  // Case 3: Valid session before logout
  await testRequest(
    "Session active before logout",
    "/me",
    "GET",
    coffeeA.token,
    200,
  );

  // Case 4: Logout current session
  await testRequest("Logout successful", "/logout", "POST", coffeeA.token, 200);

  // Case 5: Verify database revocation
  const revokedSession = await prisma.session.findUnique({
    where: {
      id: coffeeA.session.id,
    },
  });

  assert.ok(revokedSession);
  assert.ok(revokedSession.revokedAt);

  console.log("[PASS] Session revoked in database");

  // Case 6: Reuse old token
  await testRequest(
    "Old token rejected after logout",
    "/me",
    "GET",
    coffeeA.token,
    401,
  );

  // Case 7: Logout twice
  await testRequest(
    "Repeated logout rejected",
    "/logout",
    "POST",
    coffeeA.token,
    401,
  );

  // Case 8: Another device of the same user
  await testRequest(
    "Other device remains active",
    "/me",
    "GET",
    coffeeB.token,
    200,
  );

  // Case 9: Another merchant
  await testRequest(
    "Other merchant remains active",
    "/me",
    "GET",
    mart.token,
    200,
  );

  // Case 10: Attempt to revoke another session
  await testRequest(
    "Logout ignores foreign session ID in body",
    "/logout",
    "POST",
    coffeeB.token,
    200,
    {
      sessionId: mart.session.id,
      merchantId: mart.merchant.id,
      userId: mart.user.id,
    },
  );

  await testRequest(
    "Foreign session remains active",
    "/me",
    "GET",
    mart.token,
    200,
  );

  await testRequest(
    "Actual authenticated session revoked",
    "/me",
    "GET",
    coffeeB.token,
    401,
  );

  console.log("\nAll logout tests passed!");
}

await main()
  .catch((error) => {
    console.error("Test failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      await prisma.session.deleteMany({
        where: {
          id: {
            in: createdSessionIds,
          },
        },
      });

      await prisma.merchantSession.deleteMany({ where: { id: { in: createdMerchantSessionIds } } });
      console.log("Test sessions cleaned up");
    } finally {
      await prisma.$disconnect();
    }
  });
