import "dotenv/config";

const BASE_URL = process.env.TEST_AUTH_URL || "http://localhost:3001/api/auth";

async function request(path, body, token) {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(`${response.status}: ${result.message}`);
  }

  return result.data;
}

async function testLogin(merchantCode) {
  console.log(`\nTesting ${merchantCode}...`);

  const merchantResult = await request("/merchant/login", {
    code: merchantCode,
    password: process.env.SEED_MERCHANT_PASSWORD,
  });

  console.log("Merchant login successful");

  const userResult = await request(
    "/user/login",
    {
      email: "john@example.com",
      password: process.env.SEED_USER_PASSWORD,
    },
    merchantResult.token,
  );

  console.log("User login successful");

  console.log({
    merchant: userResult.merchant.name,
    merchantId: userResult.merchant.id,
    email: userResult.user.email,
    userId: userResult.user.id,
    role: userResult.user.role.name,
    permissions: userResult.user.role.permissions,
    tokenReceived: Boolean(userResult.token),
  });

  return userResult;
}

async function main() {
  const coffee = await testLogin("PPOS-COFFEE");
  const mart = await testLogin("PPOS-MART");

  if (
    coffee.merchant.id === mart.merchant.id ||
    coffee.user.id === mart.user.id ||
    coffee.user.role.name !== "ADMIN" ||
    mart.user.role.name !== "CASHIER"
  ) {
    throw new Error("Multi-merchant test failed");
  }

  console.log("\nAll authentication tests passed!");
}

await main().catch((error) => {
  console.error("Test failed:", error.message);
  process.exitCode = 1;
});
