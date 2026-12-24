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

async function main() {
  const merchant = await request("/merchant/login", "POST", {
    code: "PPOS-COFFEE",
    password: process.env.SEED_MERCHANT_PASSWORD,
  });

  assert.equal(merchant.status, 200);

  const merchantToken = merchant.body.data.token;

  const user = await request(
    "/user/login",
    "POST",
    {
      email: "john@example.com",
      password: process.env.SEED_USER_PASSWORD,
    },
    merchantToken,
  );

  assert.equal(user.status, 200);

  const userToken = user.body.data.token;

  const cases = [
    {
      name: "No token",
      token: undefined,
      expectedStatus: 401,
    },
    {
      name: "Invalid token",
      token: "invalid-token",
      expectedStatus: 401,
    },
    {
      name: "Merchant token",
      token: merchantToken,
      expectedStatus: 401,
    },
    {
      name: "Valid user token",
      token: userToken,
      expectedStatus: 200,
    },
  ];

  for (const test of cases) {
    const result = await request(
      "/protected-test",
      "GET",
      undefined,
      test.token,
    );

    assert.equal(result.status, test.expectedStatus, test.name);

    if (test.expectedStatus === 200) {
      assert.equal(result.body.data.merchantId, user.body.data.merchant.id);

      assert.equal(result.body.data.userId, user.body.data.user.id);

      assert.equal(result.body.data.role, "ADMIN");
    }

    console.log(`[PASS] ${test.name}: ${result.status}`);
  }

  console.log("\nAll user auth middleware tests passed!");
}

await main().catch((error) => {
  console.error("Test failed:", error.message);
  process.exitCode = 1;
});
