import { Router } from "express";
import { registerMerchantController } from "./merchant-registration.js";

import {
  merchantLoginController,
  userLoginController,
  getCurrentUserController,
  logoutController,
  logoutMerchantController,
  getCurrentMerchantController,
} from "./auth.controller.js";

import { requireUserAuth } from "../../middleware/user-auth.middleware.js";

import { requireMerchantAuth } from "../../middleware/merchant-auth.middleware.js";

import { requirePermission } from "../../middleware/permission.middleware.js";

import { PERMISSIONS } from "../../constants/permissions.js";

import { loginRateLimit } from "../../middleware/rate-limit.middleware.js";

const router = Router();
const merchantLimit = loginRateLimit();
const userLimit = loginRateLimit();
const registrationLimit = loginRateLimit({ max: 5 });

router.post("/merchant/register", registrationLimit, registerMerchantController);

router.post("/merchant/login", merchantLimit, merchantLoginController);
router.get("/merchant/me", requireMerchantAuth, getCurrentMerchantController);
router.post("/merchant/logout", requireMerchantAuth, logoutMerchantController);
// Backward-compatible alias for cancelling the merchant login screen.
router.post("/merchant/cancel", requireMerchantAuth, logoutMerchantController);

router.post("/user/login", userLimit, requireMerchantAuth, userLoginController);

if (process.env.NODE_ENV !== "production") {
router.get("/protected-test", requireUserAuth, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Protected route accessed successfully",
    data: req.auth,
  });
});

router.get(
  "/permission-test/product-view",
  requireUserAuth,
  requirePermission(PERMISSIONS.PRODUCT_VIEW),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Product view allowed",
    });
  },
);

router.get(
  "/permission-test/product-create",
  requireUserAuth,
  requirePermission(PERMISSIONS.PRODUCT_CREATE),
  (req, res) => {
    return res.status(200).json({
      success: true,
      message: "Product creation allowed",
    });
  },
);

}

router.get("/me", requireUserAuth, getCurrentUserController);

router.post("/logout", requireUserAuth, logoutController);

export default router;
