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

async function login(merchantCode, expectedRole) {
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
  assert.equal(user.body.data.user.role.name, expectedRole);

  return user.body.data.token;
}

async function testPermission(name, path, token, expectedStatus) {
  const result = await request(path, "GET", undefined, token);

  assert.equal(result.status, expectedStatus, name);

  console.log(`[PASS] ${name}: ${result.status}`);
}

async function main() {
  const adminToken = await login("PPOS-COFFEE", "ADMIN");
  const cashierToken = await login("PPOS-MART", "CASHIER");

  await testPermission(
    "ADMIN can view products",
    "/permission-test/product-view",
    adminToken,
    200,
  );

  await testPermission(
    "ADMIN can create products",
    "/permission-test/product-create",
    adminToken,
    200,
  );

  await testPermission(
    "CASHIER can view products",
    "/permission-test/product-view",
    cashierToken,
    200,
  );

  await testPermission(
    "CASHIER cannot create products",
    "/permission-test/product-create",
    cashierToken,
    403,
  );

  await testPermission(
    "Unauthenticated request",
    "/permission-test/product-view",
    undefined,
    401,
  );

  console.log("\nAll permission tests passed!");
}

await main().catch((error) => {
  console.error("Test failed:", error.message);
  process.exitCode = 1;
});
