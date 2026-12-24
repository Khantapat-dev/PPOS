import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./modules/auth/auth.routes.js";
import { catalogRoutes } from "./modules/catalog/catalog.routes.js";
import { orderRoutes } from "./modules/orders/order.routes.js";
import { reportRoutes } from "./modules/reports/report.routes.js";
import { managementRoutes } from "./modules/management/management.routes.js";
import { settingsRoutes } from "./modules/settings/settings.routes.js";
import { requireUserAuth } from "./middleware/user-auth.middleware.js";
import { errorHandler } from "./lib/http.js";
import { uploadRoutes } from "./modules/uploads/upload.routes.js";

const app = express();
app.disable("x-powered-by");
// Set only if the hosting platform's trusted proxy configuration is verified.
if (process.env.TRUST_PROXY_HOPS)
  app.set("trust proxy", Number(process.env.TRUST_PROXY_HOPS));
app.use(helmet());
const origins = (process.env.FRONTEND_URL || "http://localhost:5173")
  .split(",")
  .map((s) => s.trim());
app.use(cors({ origin: origins, credentials: false }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) =>
  res.json({
    success: true,
    message: "PPOS API is running",
    timestamp: new Date().toISOString(),
  }),
);
app.use(
  "/api/auth",
  (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  },
  authRoutes,
);
app.use(
  "/api",
  (req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  },
  requireUserAuth,
  catalogRoutes,
  orderRoutes,
  reportRoutes,
  managementRoutes,
  settingsRoutes,
  uploadRoutes,
);
app.use((req, res) =>
  res.status(404).json({ success: false, message: "Endpoint not found" }),
);
app.use(errorHandler);

export default app;
