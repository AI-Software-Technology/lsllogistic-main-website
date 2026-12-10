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

  if (apiOnly) {
    // Standalone backend API mode (e.g. `cd Server && npm run dev`)
    app.get("/", (_req, res) => {
      res.json({ ok: true, service: "lsl-logistics-api", mode: "api-only" });
    });
  } else if (!production) {
    // Unified development mode: mount Admin Vite middleware under /admin and Frontend under /
    const { createServer: createViteServer } = await import("vite");

    const adminRoot = path.join(projectRoot, "Admin");
    const frontendRoot = path.join(projectRoot, "frontend");

    if (fs.existsSync(path.join(adminRoot, "vite.config.ts"))) {
      const adminVite = await createViteServer({
        root: adminRoot,
        configFile: path.join(adminRoot, "vite.config.ts"),
        base: "/admin/",
        server: { middlewareMode: true },
        appType: "spa",
      });
      app.use("/admin", adminVite.middlewares);
    }

    if (fs.existsSync(path.join(frontendRoot, "vite.config.ts"))) {
      const frontendVite = await createViteServer({
        root: frontendRoot,
        configFile: path.join(frontendRoot, "vite.config.ts"),
        base: "/",
        server: { middlewareMode: true },
        appType: "spa",
      });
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

    // 1. Admin SPA static assets & direct-refresh SPA fallback under /admin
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
    app.get("/{*splat}", (_req, res) => {
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      res.sendFile(frontendIndexPath);
    });
  }

  attachErrorHandler(app);

  const server = app.listen(port, host, () => {
    const modeLabel = apiOnly ? "api-only" : production ? "production" : "development";
    console.log(`[LSL Server] Listening on http://${host}:${port} (${modeLabel})`);
  });

  let shuttingDown = false;

  const shutdown = (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;

    console.log(`[LSL Server] Received ${signal}; starting graceful shutdown...`);

    const forceTimer = setTimeout(() => {
      console.error(
        `[LSL Server] Graceful shutdown timed out after ${SHUTDOWN_TIMEOUT_MS}ms; forcing exit.`
      );
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    forceTimer.unref();

    server.close(async (closeErr) => {
      try {
        await closeMongoConnection();
      } catch (dbErr) {
        console.error(
          "[LSL Server] Error closing MongoDB connection:",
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
  console.error("[LSL Server] Failed to start:", err instanceof Error ? err.message : err);
  process.exit(1);
});
