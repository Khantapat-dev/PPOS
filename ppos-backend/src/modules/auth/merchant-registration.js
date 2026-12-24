import bcrypt from "bcryptjs";
import { z } from "zod";
import { emailSchema } from "../../lib/email.js";

import { prisma } from "../../config/prisma.js";
import { HttpError, parse, respond } from "../../lib/http.js";
import { PERMISSIONS as P } from "../../constants/permissions.js";

const password = z.string().min(8).refine(
  (value) => Buffer.byteLength(value, "utf8") <= 72,
  "Password must not exceed 72 bytes",
);

const registerSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{2,50}$/),
  name: z.string().trim().min(1).max(150),
  merchantPassword: password,
  email: emailSchema,
  displayName: z.string().trim().min(1).max(150),
  adminPassword: password,
}).strict();

export async function registerMerchantController(req, res) {
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_MERCHANT_REGISTRATION !== "true"
  ) {
    throw new HttpError(403, "Merchant registration is disabled");
  }

  const body = parse(registerSchema, req.body);

  const [merchantHash, adminHash] = await Promise.all([
    bcrypt.hash(body.merchantPassword, 12),
    bcrypt.hash(body.adminPassword, 12),
  ]);

  const result = await prisma.$transaction(async (tx) => {
    const merchant = await tx.merchant.create({
      data: {
        code: body.code,
        name: body.name,
        passwordHash: merchantHash,
      },
      select: { id: true, code: true, name: true },
    });

    const adminRole = await tx.role.create({
      data: {
        merchantId: merchant.id,
        name: "ADMIN",
        permissions: [P.ALL],
      },
    });

    await tx.role.create({
      data: {
        merchantId: merchant.id,
        name: "CASHIER",
        permissions: [
          P.PRODUCT_VIEW,
          P.ORDER_VIEW,
          P.ORDER_CREATE,
          P.PAYMENT_CREATE,
        ],
      },
    });

    const user = await tx.user.create({
      data: {
        merchantId: merchant.id,
        roleId: adminRole.id,
        email: body.email,
        displayName: body.displayName,
        passwordHash: adminHash,
      },
      select: {
        id: true,
        email: true,
        displayName: true,
        roleId: true,
      },
    });

    return { merchant, user };
  });

  respond(res, result, 201);
}
