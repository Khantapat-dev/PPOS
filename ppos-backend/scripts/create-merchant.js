// Provision a new merchant from a trusted server-side terminal, never from a public API.
import "dotenv/config";
import { z } from "zod";
import { emailSchema } from "../src/lib/email.js";
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/prisma.js";

const password = z.string().min(8).refine(value => Buffer.byteLength(value, "utf8") <= 72);
const schema = z.object({
  code: z.string().trim().regex(/^[A-Z0-9-]{2,50}$/),
  name: z.string().trim().min(1).max(150),
  email: emailSchema,
  merchantPassword: password,
  adminPassword: password,
});
try {
  const args = schema.safeParse({
    code: process.argv[2], name: process.argv[3], email: process.argv[4],
    merchantPassword: process.env.NEW_MERCHANT_PASSWORD, adminPassword: process.env.NEW_ADMIN_PASSWORD,
  });
  if (!args.success) throw new Error("Usage: npm run merchant:create -- CODE 'Store name' admin@example.com (set NEW_MERCHANT_PASSWORD and NEW_ADMIN_PASSWORD securely first)");
  const { code, name, email, merchantPassword, adminPassword } = args.data;
  const [merchantHash, adminHash] = await Promise.all([bcrypt.hash(merchantPassword, 12), bcrypt.hash(adminPassword, 12)]);
  const result = await prisma.$transaction(async tx => {
    const merchant = await tx.merchant.create({ data: { code, name, passwordHash: merchantHash } });
    const role = await tx.role.create({ data: { merchantId: merchant.id, name: "ADMIN", permissions: ["*"] } });
    await tx.role.create({ data: { merchantId: merchant.id, name: "CASHIER", permissions: ["PRODUCT_VIEW", "ORDER_VIEW", "ORDER_CREATE", "PAYMENT_CREATE"] } });
    const user = await tx.user.create({ data: { merchantId: merchant.id, roleId: role.id, email, passwordHash: adminHash } });
    return { merchantId: merchant.id, code, name, userId: user.id, email };
  });
  console.log(result);
} catch (error) {
  console.error(error.code === "P2002" ? "Merchant code already exists" : error.code || error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
