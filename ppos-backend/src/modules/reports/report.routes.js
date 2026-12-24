import { Router } from "express";
import { z } from "zod";
import { requirePermission } from "../../middleware/permission.middleware.js";
import { PERMISSIONS as P } from "../../constants/permissions.js";
import { parse, respond } from "../../lib/http.js";
import { getSalesReport } from "./report.service.js";
import { dateKey } from "../../lib/dates.js";

export const reportRoutes = Router();
const querySchema = z.object({ startDate: z.iso.date().optional(), endDate: z.iso.date().optional() });
reportRoutes.get("/reports/sales", requirePermission(P.REPORT_VIEW), async (req, res) => {
  const { startDate, endDate } = parse(querySchema, req.query);
  respond(res, await getSalesReport(req.auth.merchantId, startDate ?? endDate ?? dateKey(), endDate ?? startDate ?? dateKey()));
});
