import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { emailSchema } from "../../lib/email.js";
import { prisma } from "../../config/prisma.js";
import { requirePermission } from "../../middleware/permission.middleware.js";
import { PERMISSIONS as P } from "../../constants/permissions.js";
import {
  parse,
  respond,
  requireAdmin,
  HttpError,
  notFound,
} from "../../lib/http.js";
import { id, text, pagination } from "../../lib/validation.js";
import { serializable } from "../../lib/transaction.js";

export const managementRoutes = Router();
const key = (merchantId, id) => ({ merchantId_id: { merchantId, id } });
const userSelect = {
  id: true,
  merchantId: true,
  roleId: true,
  email: true,
  displayName: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  role: { select: { id: true, name: true, permissions: true } },
};
const password = z
  .string()
  .min(8)
  .refine(
    (s) => Buffer.byteLength(s, "utf8") <= 72,
    "Password must not exceed 72 bytes",
  );
const userSchema = z
  .object({
    email: emailSchema,
    displayName: z.string().trim().max(150).nullable().optional(),
    password,
    roleId: id,
    isActive: z.boolean().optional(),
  })
  .strict();
const roleSchema = z
  .object({
    name: text(50),
    permissions: z
      .array(z.enum(Object.values(P)))
      .max(Object.values(P).length)
      .transform((values) => [...new Set(values)]),
  })
  .strict();
const permit = requirePermission;
const tenant = (req) => req.auth.merchantId;
const paramId = (req) => parse(id, req.params.id);

managementRoutes.get("/permissions", permit(P.ROLE_VIEW), (req, res) =>
  respond(res, Object.values(P)),
);
managementRoutes.get("/roles", permit(P.ROLE_VIEW), async (req, res) =>
  respond(
    res,
    await prisma.role.findMany({
      where: { merchantId: tenant(req) },
      orderBy: { name: "asc" },
    }),
  ),
);
managementRoutes.post("/roles", requireAdmin, async (req, res) =>
  respond(
    res,
    await prisma.role.create({
      data: { merchantId: tenant(req), ...parse(roleSchema, req.body) },
    }),
    201,
  ),
);
managementRoutes.patch("/roles/:id", requireAdmin, async (req, res) => {
  const merchantId = tenant(req);
  const roleId = paramId(req);
  const body = parse(
    roleSchema.partial().refine((v) => Object.keys(v).length > 0),
    req.body,
  );
  const result = await serializable(async (tx) => {
    const role = await tx.role.findUnique({ where: key(merchantId, roleId) });
    if (!role) notFound("Role not found");
    // Keep the wildcard administrator role intact. It is the tenant recovery account.
    if (
      role.permissions.includes("*") &&
      body.permissions &&
      !body.permissions.includes("*")
    )
      throw new HttpError(409, "Cannot remove administrator wildcard");
    return tx.role.update({ where: key(merchantId, roleId), data: body });
  });
  respond(res, result);
});
managementRoutes.delete("/roles/:id", requireAdmin, async (req, res) => {
  const merchantId = tenant(req);
  const roleId = paramId(req);
  await serializable(async (tx) => {
    const role = await tx.role.findUnique({ where: key(merchantId, roleId) });
    if (!role) notFound("Role not found");
    if (role.permissions.includes("*"))
      throw new HttpError(409, "Cannot delete administrator role");
    await tx.role.delete({ where: key(merchantId, roleId) });
  });
  respond(res, null);
});

managementRoutes.get("/users", permit(P.USER_VIEW), async (req, res) => {
  const { limit, offset } = parse(z.object(pagination), req.query);
  respond(
    res,
    await prisma.user.findMany({
      where: { merchantId: tenant(req) },
      select: userSelect,
      orderBy: [{ email: "asc" }, { id: "asc" }],
      take: limit,
      skip: offset,
    }),
  );
});
managementRoutes.post("/users", requireAdmin, async (req, res) => {
  const merchantId = tenant(req);
  const { password, ...data } = parse(userSchema, req.body);
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await serializable(async (tx) => {
    if (!(await tx.role.findUnique({ where: key(merchantId, data.roleId) })))
      notFound("Role not found");
    return tx.user.create({
      data: { merchantId, ...data, passwordHash },
      select: userSelect,
    });
  });
  respond(res, user, 201);
});
async function modifyUser(req, res, body) {
  const merchantId = tenant(req),
    userId = paramId(req);
  const { password, ...data } = body;
  const passwordHash = password ? await bcrypt.hash(password, 12) : undefined;
  const user = await serializable(async (tx) => {
    const current = await tx.user.findUnique({
      where: key(merchantId, userId),
      include: { role: true },
    });
    if (!current) notFound("User not found");
    const targetRole = data.roleId
      ? await tx.role.findUnique({ where: key(merchantId, data.roleId) })
      : current.role;
    if (!targetRole) notFound("Role not found");
    if (
      req.auth.userId === userId &&
      (data.isActive === false || !targetRole.permissions.includes("*"))
    )
      throw new HttpError(
        409,
        "Cannot deactivate or demote current administrator",
      );
    if (
      current.role.permissions.includes("*") &&
      (data.isActive === false || !targetRole.permissions.includes("*"))
    ) {
      const others = await tx.user.findMany({
        where: { merchantId, isActive: true, id: { not: userId } },
        select: { role: { select: { permissions: true } } },
      });
      if (!others.some((u) => u.role.permissions.includes("*")))
        throw new HttpError(409, "At least one active administrator required");
    }
    const updated = await tx.user.update({
      where: key(merchantId, userId),
      data: { ...data, ...(passwordHash ? { passwordHash } : {}) },
      select: userSelect,
    });
    if (
      passwordHash ||
      data.isActive === false ||
      data.roleId ||
      (data.email && data.email !== current.email)
    )
      await tx.session.updateMany({
        where: { merchantId, userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    return updated;
  });
  respond(res, user);
}
managementRoutes.patch("/users/:id", requireAdmin, (req, res) =>
  modifyUser(
    req,
    res,
    parse(
      userSchema.partial().refine((v) => Object.keys(v).length > 0),
      req.body,
    ),
  ),
);
managementRoutes.delete("/users/:id", requireAdmin, (req, res) =>
  modifyUser(req, res, { isActive: false }),
);
