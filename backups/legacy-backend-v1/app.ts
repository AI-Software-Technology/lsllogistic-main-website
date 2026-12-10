import express, { type Express, type NextFunction, type Request, type Response } from "express";
import { getTrustProxy } from "./config/env.ts";
import { checkMongoHealth } from "./db/mongo.ts";
import {
  noStoreHeaders,
  rejectMongoOperators,
  securityHeaders,
} from "./middleware/security.ts";
import adminAuthRoutes from "./routes/admin/auth.ts";
import adminCoreRoutes from "./routes/admin/core.ts";
import adminEnquiriesRoutes from "./routes/admin/enquiries.ts";
import adminOrdersRoutes from "./routes/admin/orders.ts";
import publicEnquiriesRoutes from "./routes/public/enquiries.ts";
import publicTrackingRoutes from "./routes/public/tracking.ts";

export function createExpressApp(): Express {
  const app = express();

  app.set("trust proxy", getTrustProxy());
  app.disable("x-powered-by");

  app.use(securityHeaders);
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false, limit: "1mb" }));
  app.use("/api", rejectMongoOperators);

  app.get("/api/health", async (_req, res) => {
    const dbHealth = await checkMongoHealth();
    res.json({
      ok: true,
      database: !dbHealth.configured
        ? "not_configured"
        : dbHealth.connected
        ? "connected"
        : "unavailable",
    });
  });

  app.use("/api/enquiries", publicEnquiriesRoutes);
  app.use("/api/tracking", publicTrackingRoutes);
  app.use("/api/admin", noStoreHeaders);
  app.use("/api/admin/auth", adminAuthRoutes);
  app.use("/api/admin/enquiries", adminEnquiriesRoutes);
  app.use("/api/admin", adminOrdersRoutes);
  app.use("/api/admin", adminCoreRoutes);

  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && "body" in err) {
      res.status(400).json({ error: "Malformed JSON request body." });
      return;
    }
    console.error("[Server] Unhandled error:", err instanceof Error ? err.message : "unknown");
    res.status(500).json({ error: "An unexpected server error occurred." });
  });

  return app;
}
