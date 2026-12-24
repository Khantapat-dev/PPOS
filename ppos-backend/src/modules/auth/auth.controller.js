import { merchantLoginSchema, userLoginSchema } from "./auth.schema.js";

import { loginMerchant, loginUser, logoutUser, logoutMerchant } from "./auth.service.js";

export async function merchantLoginController(req, res, next) {
  try {
    const parsed = merchantLoginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid request data",
        errors: parsed.error.flatten(),
      });
    }

    const result = await loginMerchant(parsed.data);

    return res.status(200).json({
      success: true,
      message: "Merchant login successful",
      data: result,
    });
  } catch (error) {
    if (error.message === "Invalid merchant credentials") {
      return res.status(401).json({
        success: false,
        message: "Invalid merchant credentials",
      });
    }

    next(error);
  }
}

export async function userLoginController(req, res, next) {
  try {
    const parsed = userLoginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid request data",
        errors: parsed.error.flatten(),
      });
    }

    const result = await loginUser({
      merchantId: req.merchant.id,
      merchantSessionId: req.merchant.merchantSessionId,
      email: parsed.data.email,
      password: parsed.data.password,
    });

    return res.status(200).json({
      success: true,
      message: "User login successful",
      data: result,
    });
  } catch (error) {
    if (
      error.message === "Invalid user credentials" ||
      error.message === "Merchant session is invalid or expired"
    ) {
      return res.status(401).json({
        success: false,
        message: error.message,
      });
    }

    return next(error);
  }
}

export function getCurrentUserController(req, res) {
  const auth = req.auth;

  return res.status(200).json({
    success: true,
    message: "Current user retrieved successfully",
    data: {
      merchant: auth.merchant,
      merchantSession: { id: auth.merchantSessionId, expiresAt: auth.merchantSessionExpiresAt },
      session: { id: auth.sessionId, expiresAt: auth.sessionExpiresAt },
      user: {
        id: auth.userId,
        email: auth.email,
        displayName: auth.displayName,
        role: {
          id: auth.roleId,
          name: auth.role,
          permissions: auth.permissions,
        },
      },
    },
  });
}

export async function logoutController(req, res, next) {
  try {
    const { sessionId, merchantId, merchantSessionId, userId } = req.auth;

    await logoutUser({
      sessionId,
      merchantId,
      merchantSessionId,
      userId,
    });

    return res.status(200).json({
      success: true,
      message: "Logout successful",
    });
  } catch (error) {
    return next(error);
  }
}

export function getCurrentMerchantController(req, res) {
  return res.status(200).json({
    success: true,
    message: "Current merchant retrieved successfully",
    data: {
      merchant: req.merchant.merchant,
      merchantSession: { id: req.merchant.merchantSessionId, expiresAt: req.merchant.sessionExpiresAt },
    },
  });
}

export async function logoutMerchantController(req, res) {
  const revoked = await logoutMerchant({ merchantId: req.merchant.id, merchantSessionId: req.merchant.merchantSessionId });
  if (!revoked) return res.status(401).json({ success: false, message: "Merchant session is invalid or expired" });
  return res.status(200).json({ success: true, message: "Merchant logout successful" });
}
