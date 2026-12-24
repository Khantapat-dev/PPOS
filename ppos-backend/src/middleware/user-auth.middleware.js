import jwt from "jsonwebtoken";
import { z } from "zod";

import { prisma } from "../config/prisma.js";

const userTokenSchema = z.object({
  tokenType: z.literal("user"),
  sessionId: z.uuid(),
  merchantSessionId: z.uuid(),
  merchantId: z.uuid(),
  userId: z.uuid(),
  exp: z.number().int().positive(),
});

export async function requireUserAuth(req, res, next) {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "User token is required",
    });
  }

  const token = authorization.slice(7);

  let decoded;

  // 1. Verify JWT
  try {
    decoded = jwt.verify(token, process.env.JWT_USER_SECRET, {
      algorithms: ["HS256"],
    });
  } catch (error) {
    return res.status(401).json({
      success: false,
      message:
        error.name === "TokenExpiredError"
          ? "User token expired"
          : "Invalid user token",
    });
  }

  // 2. Validate token claims
  const parsed = userTokenSchema.safeParse(decoded);

  if (!parsed.success) {
    return res.status(401).json({
      success: false,
      message: "Invalid user token",
    });
  }

  const { sessionId, merchantId, merchantSessionId, userId } = parsed.data;

  try {
    // 3. Validate session and account
    const now = new Date();
    const session = await prisma.session.findFirst({
      where: {
        id: sessionId,
        merchantId,
        merchantSessionId,
        userId,
        revokedAt: null,
        expiresAt: {
          gt: now,
        },
        merchantSession: { is: { revokedAt: null, expiresAt: { gt: now } } },
        user: {
          isActive: true,
          merchant: {
            isActive: true,
          },
        },
      },
      select: {
        id: true,
        expiresAt: true,
        merchantSession: { select: { id: true, expiresAt: true } },
        user: {
          select: {
            id: true,
            merchantId: true,
            email: true,
            displayName: true,
            merchant: {
              select: {
                id: true,
                code: true,
                name: true,
              },
            },
            role: {
              select: {
                id: true,
                name: true,
                permissions: true,
              },
            },
          },
        },
      },
    });

    if (!session) {
      return res.status(401).json({
        success: false,
        message: "Session is invalid or expired",
      });
    }

    const user = session.user;

    // 4. Attach authenticated context
    req.auth = {
      sessionId: session.id,
      sessionExpiresAt: session.expiresAt,
      merchantSessionId: session.merchantSession.id,
      merchantSessionExpiresAt: session.merchantSession.expiresAt,

      merchantId: user.merchantId,
      userId: user.id,
      email: user.email,
      displayName: user.displayName,

      roleId: user.role.id,
      role: user.role.name,
      permissions: user.role.permissions,

      merchant: {
        id: user.merchant.id,
        code: user.merchant.code,
        name: user.merchant.name,
      },
    };

    return next();
  } catch (error) {
    return next(error);
  }
}
