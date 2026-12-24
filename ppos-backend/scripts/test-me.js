import "dotenv/config";
import assert from "node:assert/strict";

const BASE_URL = process.env.TEST_AUTH_URL || "http://localhost:3001/api/auth";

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

async function testMe(merchantCode, expectedRole) {
  const merchant = await request("/merchant/login", "POST", {
    code: merchantCode,
    password: process.env.SEED_MERCHANT_PASSWORD,
  });

  assert.equal(merchant.status, 200);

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

  const me = await request("/me", "GET", undefined, user.body.data.token);

  assert.equal(me.status, 200);
  assert.equal(me.body.data.merchant.code, merchantCode);
  assert.equal(me.body.data.user.role.name, expectedRole);

  assert.deepEqual(me.body.data.merchant, user.body.data.merchant);

  assert.deepEqual(me.body.data.user, user.body.data.user);

  assert.equal(Object.hasOwn(me.body.data, "token"), false);

  console.log(`[PASS] ${merchantCode} /me`);

  console.log({
    merchant: me.body.data.merchant.name,
    email: me.body.data.user.email,
    role: me.body.data.user.role.name,
    permissions: me.body.data.user.role.permissions,
  });

  const merchantOnly = await request(
    "/me",
    "GET",
    undefined,
    merchant.body.data.token,
  );

  assert.equal(merchantOnly.status, 401);

  console.log(`[PASS] ${merchantCode} merchant token rejected`);
}

async function main() {
  await testMe("PPOS-COFFEE", "ADMIN");
  await testMe("PPOS-MART", "CASHIER");

  const unauthorized = await request("/me", "GET");

  assert.equal(unauthorized.status, 401);

  console.log("[PASS] No token: 401");

  console.log("\nAll current user tests passed!");
}

await main().catch((error) => {
  console.error("Test failed:", error.message);
  process.exitCode = 1;
});
