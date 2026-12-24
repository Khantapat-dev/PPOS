
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/prisma.js";

const merchantPassword = process.env.SEED_MERCHANT_PASSWORD;
const userPassword = process.env.SEED_USER_PASSWORD;


if (!merchantPassword || !userPassword || Buffer.byteLength(merchantPassword) > 72 || Buffer.byteLength(userPassword) > 72) {
  throw new Error(
    "SEED_MERCHANT_PASSWORD and SEED_USER_PASSWORD are required",
  );
}

const merchantPasswordHash = await bcrypt.hash(merchantPassword, 12);
const userPasswordHash = await bcrypt.hash(userPassword, 12);

const merchants = [
  {
    code: "PPOS-COFFEE",
    name: "PPOS Coffee",
    role: "ADMIN",
    permissions: ["*"],
  },
  {
    code: "PPOS-MART",
    name: "PPOS Mini Mart",
    role: "CASHIER",
    permissions: [
      "PRODUCT_VIEW",
      "ORDER_VIEW",
      "ORDER_CREATE",
      "PAYMENT_CREATE",
    ],
  },
];

async function seedMerchant(data) {
  const merchant = await prisma.merchant.upsert({
    where: { code: data.code },
    update: {
      name: data.name,
      passwordHash: merchantPasswordHash,
    },
    create: {
      code: data.code,
      name: data.name,
      passwordHash: merchantPasswordHash,
    },
  });

  const role = await prisma.role.upsert({
    where: {
      merchantId_name: {
        merchantId: merchant.id,
        name: data.role,
      },
    },
    update: {
      permissions: data.permissions,
    },
    create: {
      merchantId: merchant.id,
      name: data.role,
      permissions: data.permissions,
    },
  });

  const user = await prisma.user.upsert({
    where: {
      merchantId_email: {
        merchantId: merchant.id,
        email: "john@example.com",
      },
    },
    update: {
      roleId: role.id,
      passwordHash: userPasswordHash,
      displayName: "John",
    },
    create: {
      merchantId: merchant.id,
      roleId: role.id,
      email: "john@example.com",
      passwordHash: userPasswordHash,
      displayName: "John",
    },
  });

  if (process.env.SEED_DEMO_PRODUCTS === "true") {
    const isCoffee = data.code === "PPOS-COFFEE";
    const category = await prisma.category.upsert({
      where: { merchantId_name: { merchantId: merchant.id, name: isCoffee ? "เครื่องดื่ม" : "ตุ๊กตา" } },
      update: {},
      create: { merchantId: merchant.id, name: isCoffee ? "เครื่องดื่ม" : "ตุ๊กตา" },
    });
    const samples = isCoffee
      ? [["Americano", 6500, "000001"], ["Latte", 8500, "000002"], ["Mocha", 9000, "000003"]]
      : [["Teddy Bear", 19900, "000001"], ["Rabbit Plush", 14900, "000002"], ["Whale Plush", 24900, "000003"]];
    for (const [name, priceCents, barcode] of samples) {
      await prisma.$transaction(async tx => {
        const existing = await tx.product.findUnique({ where: { merchantId_barcode: { merchantId: merchant.id, barcode } } });
        if (existing) return;
        const product = await tx.product.create({ data: { merchantId: merchant.id, categoryId: category.id, name, priceCents, barcode, stock: 20 } });
        await tx.stockMovement.create({ data: { merchantId: merchant.id, productId: product.id, userId: user.id, type: "IN", beforeStock: 0, afterStock: 20, quantity: 20, reason: "Demo opening stock" } });
      });
    }
  }
  console.log({
    merchant: merchant.name,
    merchantId: merchant.id,
    email: user.email,
    userId: user.id,
    role: role.name,
  });
}

async function main() {
  for (const merchant of merchants) {
    await seedMerchant(merchant);
  }

  console.log("Seed completed successfully!");
}

try {
  await main();
} catch (error) {
  console.error("Seed failed:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
