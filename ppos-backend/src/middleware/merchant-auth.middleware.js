import jwt from "jsonwebtoken";
import { z } from "zod";

import { prisma } from "../config/prisma.js";

const merchantTokenSchema = z.object({
  tokenType: z.literal("merchant"),
  merchantId: z.uuid(),
  merchantSessionId: z.uuid(),
  exp: z.number().int().positive(),
});

export async function requireMerchantAuth(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Merchant token is required",
    });
  }

  const token = authorization.slice(7);

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_MERCHANT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        error.name === "TokenExpiredError"
          ? "Merchant token expired"
          : "Invalid merchant token",
    });
  }

  const parsed = merchantTokenSchema.safeParse(decoded);

  if (!parsed.success) {
    return res.status(401).json({
      success: false,
      message: "Invalid merchant token",
    });
  }

  const { merchantId, merchantSessionId } = parsed.data;

  try {
    const session = await prisma.merchantSession.findFirst({
      where: {
        id: merchantSessionId,
        merchantId,
        revokedAt: null,
        expiresAt: {
          gt: new Date(),
        },
        merchant: {
          isActive: true,
        },
      },
      select: {
        id: true,
        merchantId: true,
        expiresAt: true,
        merchant: { select: { id: true, code: true, name: true } },
      },
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Merchant session is invalid or expired",
      });
    }

    req.merchant = {
      id: session.merchantId,
      merchantSessionId: session.id,
      sessionExpiresAt: session.expiresAt,
      merchant: session.merchant,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}
