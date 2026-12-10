/**
 * PM2 Production Configuration for LSL Logistics Network (Hostinger VPS)
 *
 * IMPORTANT:
 * - Runs in single-instance `fork` mode (`instances: 1`) so in-memory rate-limit
 *   buckets and revoked session tokens stay consistent across all requests.
 * - Requires Node.js >= 22.12.0 (native TypeScript execution for `server.ts`).
 * - Secrets (MONGODB_URI, SESSION_SECRET, etc.) must live in `.env` (`chmod 600`),
 *   NOT inside this file.
 */
module.exports = {
  apps: [
    {
      name: "lsl-logistics",
      script: "server.ts",
      interpreter: "node",
      cwd: __dirname + "/..",
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      min_uptime: "10s",
      max_restarts: 10,
      kill_timeout: 12000,
      env_production: {
        NODE_ENV: "production",
        HOST: "127.0.0.1",
        PORT: 3000,
      },
      out_file: "./logs/pm2-out.log",
      error_file: "./logs/pm2-error.log",
      merge_logs: true,
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
    },
  ],
};
