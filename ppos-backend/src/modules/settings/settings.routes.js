import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/prisma.js";
import { requirePermission } from "../../middleware/permission.middleware.js";
import { PERMISSIONS as P } from "../../constants/permissions.js";
import { parse, respond } from "../../lib/http.js";
import { serializable } from "../../lib/transaction.js";

export const settingsRoutes = Router();
const defaults = {
  inventory: { lowStockThreshold: 5 },
  receipt: {
    paperSize: "80mm",
    header: "",
    footer: "ขอบคุณที่ใช้บริการ",
    showCashier: true,
    showStoreAddress: true,
    showStorePhone: true,
  },
  payment: { promptPayId: "", enableCash: true, enableQR: true },
};
const schema = z
  .object({
    store: z
      .object({
        name: z.string().trim().min(1).max(150).optional(),
        phone: z.string().trim().max(20).nullable().optional(),
        address: z.string().trim().max(500).nullable().optional(),
      })
      .strict()
      .optional(),
    inventory: z
      .object({
        lowStockThreshold: z.number().int().min(0).max(1000000).optional(),
      })
      .strict()
      .optional(),
    receipt: z
      .object({
        paperSize: z.enum(["58mm", "80mm"]).optional(),
        header: z.string().max(500).optional(),
        footer: z.string().max(500).optional(),
        showCashier: z.boolean().optional(),
        showStoreAddress: z.boolean().optional(),
        showStorePhone: z.boolean().optional(),
      })
      .strict()
      .optional(),
    payment: z
      .object({
        promptPayId: z.string().trim().max(30).optional(),
        enableCash: z.boolean().optional(),
        enableQR: z.boolean().optional(),
      })
      .strict()
      .optional(),
  })
  .strict();
function mergeSettings(stored = {}, patch = {}) {
  return Object.fromEntries(
    Object.entries(defaults).map(([key, value]) => [
      key,
      { ...value, ...stored[key], ...patch[key] },
    ]),
  );
}
async function getSettings(db, merchantId) {
  const merchant = await db.merchant.findUniqueOrThrow({
    where: { id: merchantId },
    select: {
      id: true,
      code: true,
      name: true,
      phone: true,
      address: true,
      settings: { select: { data: true } },
    },
  });
  const { settings, ...store } = merchant;
  return { store, ...mergeSettings(settings?.data) };
}
// Settings used by the POS and receipt are readable by authenticated staff.
settingsRoutes.get("/settings", async (req, res) =>
  respond(res, await getSettings(prisma, req.auth.merchantId)),
);
settingsRoutes.patch(
  "/settings",
  requirePermission(P.SETTINGS_UPDATE),
  async (req, res) => {
    const { store, ...patch } = parse(schema, req.body);
    const merchantId = req.auth.merchantId;
    const data = await serializable(async (tx) => {
      if (store)
        await tx.merchant.update({ where: { id: merchantId }, data: store });
      const previous = await tx.merchantSetting.findUnique({
        where: { merchantId },
      });
      const settings = mergeSettings(previous?.data, patch);
      await tx.merchantSetting.upsert({
        where: { merchantId },
        update: { data: settings },
        create: { merchantId, data: settings },
      });
      return getSettings(tx, merchantId);
    });
    respond(res, data);
  },
);
