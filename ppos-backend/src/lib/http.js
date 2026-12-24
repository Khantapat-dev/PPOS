export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function parse(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) throw new HttpError(400, "Invalid request data", result.error.flatten());
  return result.data;
}

export function respond(res, data, status = 200) {
  return res.status(status).json({ success: true, data });
}

export function notFound(message = "Resource not found") {
  throw new HttpError(404, message);
}

export function hasPermission(auth, permission) {
  return Array.isArray(auth?.permissions) && (auth.permissions.includes("*") || auth.permissions.includes(permission));
}

export function requireAdmin(req, res, next) {
  if (!hasPermission(req.auth, "*")) return next(new HttpError(403, "Merchant administrator required"));
  next();
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof HttpError) return res.status(error.status).json({ success: false, message: error.message, ...(error.details ? { errors: error.details } : {}) });
  if (error.code === "P2002") return res.status(409).json({ success: false, message: "Duplicate record" });
  if (error.code === "P2025") return res.status(404).json({ success: false, message: "Resource not found" });
  if (error.code === "P2003") return res.status(409).json({ success: false, message: "Record is referenced by another resource" });
  if (error.code === "P2034") return res.status(409).json({ success: false, message: "Concurrent change; please retry" });
  if (error.type === "entity.parse.failed") return res.status(400).json({ success: false, message: "Invalid JSON" });
  if (error.type === "entity.too.large") return res.status(413).json({ success: false, message: "Request too large" });
  console.error("Unexpected API error", error.code ?? error.name);
  return res.status(500).json({ success: false, message: "Internal server error" });
}
