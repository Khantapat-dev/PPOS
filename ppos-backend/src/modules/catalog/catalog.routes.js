import { Router } from "express";
import { requirePermission } from "../../middleware/permission.middleware.js";
import { PERMISSIONS as P } from "../../constants/permissions.js";
import { parse, respond, hasPermission, HttpError } from "../../lib/http.js";
import { id } from "../../lib/validation.js";
import * as schema from "./catalog.schema.js";
import * as service from "./catalog.service.js";

export const catalogRoutes = Router();
const permit = requirePermission;
const tenant = req => req.auth.merchantId;
const paramId = req => parse(id, req.params.id);
const inventoryAccess = req => hasPermission(req.auth, P.INVENTORY_VIEW) || hasPermission(req.auth, P.PRODUCT_UPDATE);

// Cashiers need category names to filter their product catalog.
catalogRoutes.get("/categories", async (req, res) => {
  if (!hasPermission(req.auth, P.PRODUCT_VIEW) && !hasPermission(req.auth, P.CATEGORY_VIEW)) throw new HttpError(403, "Insufficient permissions");
  respond(res, await service.getCategories(tenant(req)));
});
catalogRoutes.post("/categories", permit(P.CATEGORY_CREATE), async (req, res) =>
  respond(res, await service.createCategory(tenant(req), parse(schema.categorySchema, req.body)), 201));
catalogRoutes.patch("/categories/:id", permit(P.CATEGORY_UPDATE), async (req, res) =>
  respond(res, await service.updateCategory(tenant(req), paramId(req), parse(schema.categorySchema, req.body))));
catalogRoutes.delete("/categories/:id", permit(P.CATEGORY_DELETE), async (req, res) => {
  await service.deleteCategory(tenant(req), paramId(req));
  respond(res, null);
});
catalogRoutes.get("/products", permit(P.PRODUCT_VIEW), async (req, res) => {
  const query = parse(schema.productsQuery, req.query);
  query.includeInactive = query.includeInactive && inventoryAccess(req);
  respond(res, await service.listProducts(tenant(req), query));
});
catalogRoutes.get("/products/:id", permit(P.PRODUCT_VIEW), async (req, res) =>
  respond(res, await service.getProduct(tenant(req), paramId(req), inventoryAccess(req))));
catalogRoutes.post("/products", permit(P.PRODUCT_CREATE), async (req, res) =>
  respond(res, await service.createProduct(req.auth, parse(schema.createProductSchema, req.body)), 201));
catalogRoutes.patch("/products/:id", async (req, res) => {
  const body = parse(schema.updateProductSchema, req.body);
  if ("isActive" in body && !hasPermission(req.auth, P.PRODUCT_TOGGLE)) throw new HttpError(403, "Insufficient permissions");
  if (Object.keys(body).some(key => key !== "isActive") && !hasPermission(req.auth, P.PRODUCT_UPDATE)) throw new HttpError(403, "Insufficient permissions");
  respond(res, await service.updateProduct(tenant(req), paramId(req), body));
});
catalogRoutes.delete("/products/:id", permit(P.PRODUCT_DELETE), async (req, res) =>
  respond(res, await service.updateProduct(tenant(req), paramId(req), { isActive: false })));
catalogRoutes.post("/inventory/adjust", permit(P.INVENTORY_ADJUST), async (req, res) =>
  respond(res, await service.adjustStock(req.auth, parse(schema.adjustmentSchema, req.body))));
catalogRoutes.get("/inventory/movements", permit(P.INVENTORY_VIEW), async (req, res) =>
  respond(res, await service.listMovements(tenant(req), parse(schema.movementsQuery, req.query))));
