import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../../config/prisma.js";
import { AUTH_CONFIG } from "../../constants/auth.js";

const merchantDTO = ({ id, code, name }) => ({ id, code, name });
const sessionDTO = ({ id, expiresAt }) => ({ id, expiresAt });

// Step one: authenticate the terminal's merchant. This token is reusable for user login.
export async function loginMerchant({ code, password }) {
  const merchant = await prisma.merchant.findUnique({ where: { code } });
  if (!merchant || !merchant.isActive || !(await bcrypt.compare(password, merchant.passwordHash))) {
    throw new Error("Invalid merchant credentials");
  }
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = new Date((issuedAt + AUTH_CONFIG.MERCHANT_TOKEN_TTL_SECONDS) * 1000);

  const { merchantSession, token } = await prisma.$transaction(async (tx) => {
    const merchantSession = await tx.merchantSession.create({
      data: { merchantId: merchant.id, expiresAt },
    });
    const token = jwt.sign(
      { merchantId: merchant.id, merchantSessionId: merchantSession.id, tokenType: "merchant", iat: issuedAt },
      process.env.JWT_MERCHANT_SECRET,
      { expiresIn: AUTH_CONFIG.MERCHANT_TOKEN_TTL_SECONDS, algorithm: "HS256" },
    );
    return { merchantSession, token };
  });
  return {
    merchant: merchantDTO(merchant),
    merchantSession: sessionDTO(merchantSession),
    token,
    expiresIn: AUTH_CONFIG.MERCHANT_TOKEN_TTL_SECONDS,
  };
}

// Step two: verify credentials only inside the authenticated merchant.
// Successful login replaces the previous operator on THIS terminal.
export async function loginUser({ merchantId, merchantSessionId, email, password }) {
  const user = await prisma.user.findUnique({
    where: { merchantId_email: { merchantId, email } },
    include: { merchant: true, role: true },
  });
  if (!user || !user.isActive || !user.merchant.isActive || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new Error("Invalid user credentials");
  }

  const { session, token, merchantSession, currentUser, expiresIn } = await prisma.$transaction(async (tx) => {
    // Serialize operator replacement and merchant logout on the parent row.
    // Tagged query parameters, not string interpolation.
    const locked = await tx.$queryRaw`
      SELECT id FROM merchant_sessions
      WHERE id = ${merchantSessionId}::uuid AND merchant_id = ${merchantId}::uuid
      FOR UPDATE
    `;
    if (locked.length !== 1) throw new Error("Merchant session is invalid or expired");

    const now = new Date();
    const merchantSession = await tx.merchantSession.findFirst({
      where: { id: merchantSessionId, merchantId, revokedAt: null, expiresAt: { gt: now }, merchant: { isActive: true } },
    });
    if (!merchantSession) throw new Error("Merchant session is invalid or expired");

    // Do not issue a token if credentials or account state changed during bcrypt verification.
    const currentUser = await tx.user.findUnique({
      where: { merchantId_id: { merchantId, id: user.id } },
      include: { merchant: true, role: true },
    });
    if (!currentUser || !currentUser.isActive || !currentUser.merchant.isActive ||
        currentUser.passwordHash !== user.passwordHash || currentUser.email !== email) {
      throw new Error("Invalid user credentials");
    }

    const issuedAt = Math.floor(Date.now() / 1000);
    const expiresIn = Math.min(AUTH_CONFIG.USER_TOKEN_TTL_SECONDS, Math.floor(merchantSession.expiresAt.getTime() / 1000) - issuedAt);
    if (expiresIn <= 0) throw new Error("Merchant session is invalid or expired");

    // Revoke all previous user tokens under this merchant session only.
    await tx.session.updateMany({
      where: { merchantId, merchantSessionId, revokedAt: null },
      data: { revokedAt: now },
    });

    const session = await tx.session.create({
      data: {
        merchantId, merchantSessionId, userId: currentUser.id,
        expiresAt: new Date((issuedAt + expiresIn) * 1000),
      },
    });
    const token = jwt.sign(
      { merchantId, merchantSessionId, userId: currentUser.id, sessionId: session.id, tokenType: "user", iat: issuedAt },
      process.env.JWT_USER_SECRET,
      { expiresIn, algorithm: "HS256" },
    );
    return { session, merchantSession, currentUser, token, expiresIn };
  }, { isolationLevel: "ReadCommitted" });

  return {
    merchant: merchantDTO(currentUser.merchant),
    merchantSession: sessionDTO(merchantSession),
    user: {
      id: currentUser.id, email: currentUser.email, displayName: currentUser.displayName,
      role: { id: currentUser.role.id, name: currentUser.role.name, permissions: currentUser.role.permissions },
    },
    session: sessionDTO(session),
    token,
    expiresIn,
  };
}

export async function logoutUser({ sessionId, merchantId, merchantSessionId, userId }) {
  const result = await prisma.session.updateMany({
    where: { id: sessionId, merchantId, merchantSessionId, userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  return { revoked: result.count > 0 };
}

// Close only this terminal's merchant session, not the merchant account or other terminals.
export async function logoutMerchant({ merchantId, merchantSessionId }) {
  return prisma.$transaction(async (tx) => {
    const now = new Date();
    const parent = await tx.merchantSession.updateMany({
      where: { id: merchantSessionId, merchantId, revokedAt: null },
      data: { revokedAt: now },
    });
    if (parent.count !== 1) return false;

    await tx.session.updateMany({
      where: { merchantId, merchantSessionId, revokedAt: null },
      data: { revokedAt: now },
    });
    return true;
  }, { isolationLevel: "ReadCommitted" });
}
