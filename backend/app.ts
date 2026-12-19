import express, { type Express, type NextFunction, type Request, type Response } from "express";
import { getTrustProxy } from "./Config/env.ts";
import { checkMongoHealth } from "./DB/mongo.ts";
import {
  noStoreHeaders,
  rejectMongoOperators,
  securityHeaders,
} from "./Middlewares/security.ts";
import adminAuthRoutes from "./Routes/admin/authRoutes.ts";
import adminCoreRoutes from "./Routes/admin/coreRoutes.ts";
import adminEnquiryRoutes from "./Routes/admin/enquiryRoutes.ts";
import adminOrderRoutes from "./Routes/admin/orderRoutes.ts";
import publicEnquiryRoutes from "./Routes/public/enquiryRoutes.ts";
import publicSeoRoutes, { normalizePublicTrailingSlash } from "./Routes/public/seoRoutes.ts";
import publicTrackingRoutes from "./Routes/public/trackingRoutes.ts";

export function createExpressApp(): Express {
  const app = express();

  app.set("trust proxy", getTrustProxy());
  app.disable("x-powered-by");

  app.use(securityHeaders);
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false, limit: "1mb" }));
  app.use("/api", (_req, res, next) => {
    res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
    next();
  });
  app.use("/api", rejectMongoOperators);

  // Public technical SEO endpoints & canonical trailing-slash normalization
  app.use(normalizePublicTrailingSlash);
  app.use(publicSeoRoutes);

  // API routes are always registered before any Admin or Frontend static/SPA handlers.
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

  app.use("/api/enquiries", publicEnquiryRoutes);
  app.use("/api/tracking", publicTrackingRoutes);
  app.use("/api/admin", noStoreHeaders);
  app.use("/api/admin/auth", adminAuthRoutes);
  app.use("/api/admin/enquiries", adminEnquiryRoutes);
  app.use("/api/admin", adminOrderRoutes);
  app.use("/api/admin", adminCoreRoutes);

  // Unknown API routes always return JSON 404 and never fall through to SPA HTML.
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found." });
  });

  return app;
}

export function attachErrorHandler(app: Express): void {
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof SyntaxError && "body" in err) {
      res.status(400).json({ error: "Malformed JSON request body." });
      return;
    }
    console.error("[Server] Unhandled error:", err instanceof Error ? err.message : "unknown");
    res.status(500).json({ error: "An unexpected server error occurred." });
  });
}
