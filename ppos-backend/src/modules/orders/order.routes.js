import { Router } from "express";
import { requirePermission } from "../../middleware/permission.middleware.js";
import { PERMISSIONS as P } from "../../constants/permissions.js";
import { parse, respond, hasPermission, HttpError } from "../../lib/http.js";
import { id } from "../../lib/validation.js";
import {
  createOrderSchema,
  paymentSchema,
  orderQuery,
} from "./order.schema.js";
import * as service from "./order.service.js";

export const orderRoutes = Router();
const permit = requirePermission;
orderRoutes.get("/orders", permit(P.ORDER_VIEW), async (req, res) =>
  respond(
    res,
    await service.listOrders(req.auth.merchantId, parse(orderQuery, req.query)),
  ),
);
orderRoutes.get(
  "/orders/by-request/:requestId",
  permit(P.ORDER_CREATE),
  async (req, res) => {
    const requestId = parse(id, req.params.requestId);

    const order = await service.getOrderByRequestId(req.auth, requestId);

    respond(res, order);
  },
);
orderRoutes.post(
  "/orders/by-request/:requestId/abandon",
  permit(P.ORDER_CREATE),
  async (req, res) =>
    respond(
      res,
      await service.abandonCheckout(req.auth, parse(id, req.params.requestId)),
    ),
);
orderRoutes.get("/orders/:id", permit(P.ORDER_VIEW), async (req, res) =>
  respond(
    res,
    await service.getOrder(req.auth.merchantId, parse(id, req.params.id)),
  ),
);
orderRoutes.post("/orders", permit(P.ORDER_CREATE), async (req, res) =>
  respond(
    res,
    await service.createOrder(req.auth, parse(createOrderSchema, req.body)),
    201,
  ),
);
orderRoutes.patch(
  "/orders/:id/cancel",
  permit(P.ORDER_CANCEL),
  async (req, res) =>
    respond(
      res,
      await service.cancelOrder(req.auth.merchantId, parse(id, req.params.id)),
    ),
);
orderRoutes.post("/payments", permit(P.PAYMENT_CREATE), async (req, res) => {
  const body = parse(paymentSchema, req.body);
  if (body.orderId && !hasPermission(req.auth, P.ORDER_VIEW))
    throw new HttpError(403, "Order view permission required");
  if (!body.orderId && !hasPermission(req.auth, P.ORDER_CREATE))
    throw new HttpError(403, "Order creation permission required");
  respond(res, await service.createPayment(req.auth, body), 201);
});
