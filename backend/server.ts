import fs from "node:fs";
import path from "node:path";
import express, { type Response } from "express";
import { attachErrorHandler, createExpressApp } from "./app.ts";
import {
  getHost,
  getPort,
  getProjectRootDir,
  isApiOnlyMode,
  isProduction,
  validateEnvironment,
} from "./Config/env.ts";
import { closeMongoConnection } from "./DB/mongo.ts";
import { isKnownPublicRoute } from "./Routes/public/seoRoutes.ts";

const SHUTDOWN_TIMEOUT_MS = 10_000;

function applyStaticCacheHeaders(
  res: Response,
  filePath: string,
  indexPath: string,
  assetsDirPrefix: string
): void {
  if (filePath === indexPath || filePath.endsWith(".html")) {
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    return;
  }
  if (filePath.startsWith(assetsDirPrefix)) {
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    return;
  }
  res.setHeader("Cache-Control", "public, max-age=3600");
}

async function startServer() {
  // Validate critical runtime configuration before binding ports or loading Vite.
  validateEnvironment();

  const app = createExpressApp();
  const host = getHost();
  const port = getPort();
  const production = isProduction();
  const apiOnly = isApiOnlyMode();
  const projectRoot = getProjectRootDir();

  const closableDevServers: Array<{ close: () => Promise<void> }> = [];

  if (apiOnly) {
    // Standalone backend API mode (e.g. `npm --workspace=@lsl/backend run dev`)
    app.get("/", (_req, res) => {
      res.json({ ok: true, service: "lsl-logistics-api", mode: "api-only" });
    });
  } else if (!production) {
    // Unified development mode:
    // - /api/* handled by Express above
    // - /admin & /admin/* handled by Admin Vite middleware (preserving full /admin/ URL prefix)
    // - / & /* handled by Public Frontend Vite middleware
    const { createServer: createViteServer } = await import("vite");

    const adminRoot = path.join(projectRoot, "Admin");
    const frontendRoot = path.join(projectRoot, "frontend");

    if (fs.existsSync(path.join(adminRoot, "vite.config.ts"))) {
      const adminVite = await createViteServer({
        root: adminRoot,
        configFile: path.join(adminRoot, "vite.config.ts"),
        base: "/admin/",
        server: { middlewareMode: true, hmr: false, ws: false },
        appType: "spa",
      });
      closableDevServers.push(adminVite);

      app.use((req, res, next) => {
        if (req.path === "/admin") {
          res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
          const queryIndex = req.originalUrl.indexOf("?");
          const suffix = queryIndex >= 0 ? req.originalUrl.slice(queryIndex) : "";
          res.redirect(302, `/admin/${suffix}`);
          return;
        }
        if (req.path.startsWith("/admin/")) {
          res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
          adminVite.middlewares(req, res, next);
          return;
        }
        next();
      });
    }

    if (fs.existsSync(path.join(frontendRoot, "vite.config.ts"))) {
      const frontendVite = await createViteServer({
        root: frontendRoot,
        configFile: path.join(frontendRoot, "vite.config.ts"),
        base: "/",
        server: { middlewareMode: true, hmr: false, ws: false },
        appType: "spa",
      });
      closableDevServers.push(frontendVite);
      app.use(frontendVite.middlewares);
    }
  } else {
    // Production mode: serve Admin/dist under /admin and frontend/dist from /
    const adminDistDir = path.join(projectRoot, "Admin", "dist");
    const adminIndexPath = path.join(adminDistDir, "index.html");
    const frontendDistDir = path.join(projectRoot, "frontend", "dist");
    const frontendIndexPath = path.join(frontendDistDir, "index.html");

    if (!fs.existsSync(adminIndexPath)) {
      throw new Error(
        `Production Admin build is missing at "${adminIndexPath}". Run "npm run build" before starting in production mode.`
      );
    }
    if (!fs.existsSync(frontendIndexPath)) {
      throw new Error(
        `Production Frontend build is missing at "${frontendIndexPath}". Run "npm run build" before starting in production mode.`
      );
    }

    const adminAssetsPrefix = path.join(adminDistDir, "assets") + path.sep;
    const frontendAssetsPrefix = path.join(frontendDistDir, "assets") + path.sep;

    // 1. Admin SPA static assets & direct-refresh SPA fallback under /admin (never indexable)
    app.use("/admin", (_req, res, next) => {
      res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
      next();
    });
    app.use(
      "/admin",
      express.static(adminDistDir, {
        index: false,
        setHeaders(res, filePath) {
          applyStaticCacheHeaders(res, filePath, adminIndexPath, adminAssetsPrefix);
        },
      })
    );
    app.use("/admin/assets", (_req, res) => {
      res.status(404).end();
    });
    app.get(["/admin", "/admin/{*splat}"], (_req, res) => {
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      res.setHeader("X-Robots-Tag", "noindex, nofollow, noarchive");
      res.sendFile(adminIndexPath);
    });

    // 2. Public Frontend SPA static assets & direct-refresh SPA fallback under /
    app.use(
      express.static(frontendDistDir, {
        index: false,
        setHeaders(res, filePath) {
          applyStaticCacheHeaders(res, filePath, frontendIndexPath, frontendAssetsPrefix);
        },
      })
    );
    app.use("/assets", (_req, res) => {
      res.status(404).end();
    });
    app.get("/{*splat}", (req, res) => {
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      const statusCode = isKnownPublicRoute(req.path) ? 200 : 404;
      if (statusCode === 404) {
        res.setHeader("X-Robots-Tag", "noindex, nofollow");
      }
      res.status(statusCode).sendFile(frontendIndexPath);
    });
  }

  attachErrorHandler(app);

  const server = app.listen(port, host, () => {
    const modeLabel = apiOnly ? "api-only" : production ? "production" : "development";
    console.log(`[LSL Backend] Listening on http://${host}:${port} (${modeLabel})`);
  });

  let shuttingDown = false;

  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;

    console.log(`[LSL Backend] Received ${signal}; starting graceful shutdown...`);

    const forceTimer = setTimeout(() => {
      console.error(
        `[LSL Backend] Graceful shutdown timed out after ${SHUTDOWN_TIMEOUT_MS}ms; forcing exit.`
      );
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    forceTimer.unref();

    server.close(async (closeErr) => {
      try {
        await Promise.allSettled(closableDevServers.map((s) => s.close()));
        await closeMongoConnection();
      } catch (dbErr) {
        console.error(
          "[LSL Backend] Error closing resources:",
          dbErr instanceof Error ? dbErr.message : "unknown"
        );
      } finally {
        clearTimeout(forceTimer);
      }
      process.exit(closeErr ? 1 : 0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer().catch((err) => {
  console.error("[LSL Backend] Failed to start:", err instanceof Error ? err.message : err);
  process.exit(1);
});
