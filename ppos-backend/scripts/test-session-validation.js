import "dotenv/config";
import assert from "node:assert/strict";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";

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

async function login(merchantCode = "PPOS-COFFEE") {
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

  return user.body.data;
}

async function testMe(name, token, expectedStatus) {
  const result = await request("/me", "GET", undefined, token);

  assert.equal(result.status, expectedStatus, name);

  console.log(`[PASS] ${name}: ${result.status}`);

  return result;
}

// Generate test-only tokens
function signTestToken(payload) {
  return jwt.sign(
    {
      ...payload,
      tokenType: "user",
    },
    process.env.JWT_USER_SECRET,
    {
      algorithm: "HS256",
      expiresIn: "10m",
    },
  );
}

async function main() {
  const coffee = await login();
  const mart = await login("PPOS-MART");

  const claims = {
    merchantId: coffee.merchant.id,
    userId: coffee.user.id,
    sessionId: coffee.session.id,
    merchantSessionId: coffee.merchantSession.id,
  };

  // Case 1: Valid session
  await testMe("Valid session", coffee.token, 200);

  // Case 2: Token without session ID
  const legacyToken = signTestToken({
    merchantId: coffee.merchant.id,
    userId: coffee.user.id,
  });

  await testMe("Legacy token without sessionId", legacyToken, 401);

  // Case 3: Session does not exist
  const missingSessionToken = signTestToken({
    ...claims,
    sessionId: randomUUID(),
  });

  await testMe("Non-existent session", missingSessionToken, 401);

  // Case 4: Session belongs to another merchant
  const mismatchedToken = signTestToken({
    ...claims,
    sessionId: mart.session.id,
  });

  await testMe("Cross-merchant session mismatch", mismatchedToken, 401);

  // Case 5: Invalid UUID
  const invalidIdToken = signTestToken({
    ...claims,
    sessionId: "invalid-uuid",
  });

  await testMe("Invalid session ID format", invalidIdToken, 401);

  // Case 6: Expired database session
  const expired = await login();

  await prisma.session.update({
    where: {
      id: expired.session.id,
    },
    data: {
      expiresAt: new Date(Date.now() - 1000),
    },
  });

  await testMe("Expired database session", expired.token, 401);

  // Case 7: Revoked session
  await prisma.session.update({
    where: {
      id: coffee.session.id,
    },
    data: {
      revokedAt: new Date(),
    },
  });

  await testMe("Revoked session", coffee.token, 401);

  // Case 8: Another session is unaffected
  await testMe("Other merchant session unaffected", mart.token, 200);

  // Case 9: Multiple sessions for same user
  const anotherCoffee = await login();

  assert.equal(anotherCoffee.user.id, coffee.user.id);

  await testMe("New session for same user", anotherCoffee.token, 200);

  await testMe("Old session remains revoked", coffee.token, 401);

  console.log("\nAll session validation tests passed!");
}

await main()
  .catch((error) => {
    console.error("Test failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      // Clean up only sessions created by this test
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
