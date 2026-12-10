import fs from "node:fs";
import path from "node:path";
import express from "express";
import { createExpressApp } from "./backend/app.ts";
import {
  getHost,
  getPort,
  isProduction,
  validateEnvironment,
} from "./backend/config/env.ts";
import { closeMongoConnection } from "./backend/db/mongo.ts";

const SHUTDOWN_TIMEOUT_MS = 10_000;

async function startServer() {
  // Validate critical runtime configuration before binding ports or starting Vite.
  validateEnvironment();

  const app = createExpressApp();
  const host = getHost();
  const port = getPort();
  const production = isProduction();

  if (!production) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, "dist");
    const distIndexPath = path.join(distDir, "index.html");

    if (!fs.existsSync(distIndexPath)) {
      throw new Error(
        `Production frontend build is missing at "${distIndexPath}". Run "npm run build" before starting in production mode.`
      );
    }

    const assetsDirPrefix = path.join(distDir, "assets") + path.sep;

    app.use(
      express.static(distDir, {
        index: false,
        setHeaders(res, filePath) {
          if (filePath === distIndexPath || filePath.endsWith(".html")) {
            res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
            return;
          }
          if (filePath.startsWith(assetsDirPrefix)) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
            return;
          }
          res.setHeader("Cache-Control", "public, max-age=3600");
        },
      })
    );

    app.get("/{*splat}", (_req, res) => {
      res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
      res.sendFile(distIndexPath);
    });
  }

  const server = app.listen(port, host, () => {
    console.log(
      `[LSL Server] Listening on http://${host}:${port} (${production ? "production" : "development"})`
    );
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
