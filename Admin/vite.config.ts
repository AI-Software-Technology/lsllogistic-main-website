import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

const ADMIN_BASE_PATH = "/admin/";

function redirectBareAdminBase(): Plugin {
  const handleBareAdmin = (
    req: { url?: string },
    res: { statusCode: number; setHeader: (k: string, v: string) => void; end: () => void },
    next: () => void
  ) => {
    if (req.url === "/admin" || req.url?.startsWith("/admin?")) {
      const suffix = req.url.slice("/admin".length);
      res.statusCode = 302;
      res.setHeader("Location", `/admin/${suffix}`);
      res.end();
      return;
    }
    next();
  };

  return {
    name: "redirect-bare-admin-base",
    configureServer(server) {
      server.middlewares.use(handleBareAdmin);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handleBareAdmin);
    },
  };
}

export default defineConfig({
  base: ADMIN_BASE_PATH,

  plugins: [react(), redirectBareAdminBase()],

  build: {
    sourcemap: false,
    outDir: "dist",
  },

  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },

  server: {
    port: 5174,
    host: "0.0.0.0",
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },

  preview: {
    port: 4174,
    host: "0.0.0.0",
    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },
});
