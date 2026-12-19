import crypto from "node:crypto";
import path from "node:path";
import dotenv from "dotenv";
import type { AdminRole } from "../Models/types.ts";

// Always resolve and load the canonical root `.env` regardless of working directory.
// Existing process.env values (e.g. platform or PM2 injected) are never overwritten.
const ROOT_ENV_PATH = path.resolve(import.meta.dirname, "../../.env");
dotenv.config({ path: ROOT_ENV_PATH });

const ephemeralSessionSecret = crypto.randomBytes(32).toString("hex");
const MIN_PRODUCTION_SESSION_SECRET_LENGTH = 32;

export type { AdminRole };
export { ADMIN_ROLES } from "../Models/types.ts";

function cleanEnv(raw: string | undefined): string {
  const trimmed = (raw ?? "").trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function parseIntInRange(
  raw: string | undefined,
  fallback: number,
  min: number,
  max: number
): number {
  const cleaned = cleanEnv(raw);
  if (!cleaned) return fallback;
  if (!/^\d+$/.test(cleaned)) return fallback;
  const parsed = Number.parseInt(cleaned, 10);
  if (Number.isNaN(parsed) || parsed < min || parsed > max) return fallback;
  return parsed;
}

export function getProjectRootDir(): string {
  return path.resolve(import.meta.dirname, "../..");
}

export function isProduction(): boolean {
  return cleanEnv(process.env.NODE_ENV) === "production";
}

export function isApiOnlyMode(): boolean {
  return cleanEnv(process.env.SERVER_MODE).toLowerCase() === "api-only";
}

export function getHost(): string {
  const configured = cleanEnv(process.env.HOST);
  return configured || "0.0.0.0";
}

export function getPort(): number {
  return parseIntInRange(process.env.PORT, 3000, 1, 65535);
}

export function getTrustProxy(): boolean | number {
  const configured = cleanEnv(process.env.TRUST_PROXY).toLowerCase();
  if (!configured) return 1;
  if (configured === "true") return true;
  if (configured === "false") return false;
  if (/^\d+$/.test(configured)) {
    return Number.parseInt(configured, 10);
  }
  return 1;
}

export function getMongoUri(): string {
  return cleanEnv(process.env.MONGODB_URI);
}

export function getMongoDbName(): string {
  const configured = cleanEnv(process.env.MONGODB_DB_NAME);
  return configured || "lsl_logistics";
}

export function getMongoOptions(): {
  maxPoolSize: number;
  connectTimeoutMS: number;
  serverSelectionTimeoutMS: number;
} {
  return {
    maxPoolSize: parseIntInRange(process.env.MONGODB_MAX_POOL_SIZE, 10, 1, 200),
    connectTimeoutMS: parseIntInRange(
      process.env.MONGODB_CONNECT_TIMEOUT_MS,
      8000,
      1000,
      60000
    ),
    serverSelectionTimeoutMS: parseIntInRange(
      process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS,
      8000,
      1000,
      60000
    ),
  };
}

export function shouldSeedDemoData(): boolean {
  const configured = cleanEnv(process.env.SEED_DEMO_DATA).toLowerCase();
  if (!configured) return true;
  return configured !== "false" && configured !== "0" && configured !== "no";
}

export function getEnvAdminConfig(): {
  email: string;
  password: string;
  name: string;
} | null {
  const email = cleanEnv(process.env.ADMIN_EMAIL).toLowerCase();
  const password = cleanEnv(process.env.ADMIN_PASSWORD);
  const name = cleanEnv(process.env.ADMIN_NAME) || "LSL Operations Admin";

  if (!email || !password) {
    return null;
  }
  return { email, password, name };
}

export function getSessionSecret(): string {
  const configured = cleanEnv(process.env.SESSION_SECRET);
  if (isProduction()) {
    if (!configured || configured.length < MIN_PRODUCTION_SESSION_SECRET_LENGTH) {
      throw new Error(
        `SESSION_SECRET must be configured and at least ${MIN_PRODUCTION_SESSION_SECRET_LENGTH} characters long in production.`
      );
    }
    return configured;
  }
  return configured || ephemeralSessionSecret;
}

export function getSessionTtlSeconds(): number {
  const cleaned = cleanEnv(process.env.SESSION_TTL_HOURS);
  if (!cleaned) return 8 * 60 * 60;
  const hours = Number(cleaned);
  if (!Number.isFinite(hours) || hours <= 0 || hours > 168) {
    return 8 * 60 * 60;
  }
  return Math.round(hours * 60 * 60);
}

/**
 * Validates critical runtime environment configuration at server boot.
 * Fails fast in production when required security settings (such as SESSION_SECRET)
 * or explicitly supplied configuration values are invalid. Never logs secret values.
 */
export function validateEnvironment(): void {
  const errors: string[] = [];

  const rawPort = cleanEnv(process.env.PORT);
  if (rawPort) {
    const portNum = Number.parseInt(rawPort, 10);
    if (!/^\d+$/.test(rawPort) || portNum < 1 || portNum > 65535) {
      errors.push("PORT must be a valid integer between 1 and 65535.");
    }
  }

  const rawPool = cleanEnv(process.env.MONGODB_MAX_POOL_SIZE);
  if (rawPool) {
    const poolNum = Number.parseInt(rawPool, 10);
    if (!/^\d+$/.test(rawPool) || poolNum < 1 || poolNum > 200) {
      errors.push("MONGODB_MAX_POOL_SIZE must be an integer between 1 and 200.");
    }
  }

  const rawConnectTimeout = cleanEnv(process.env.MONGODB_CONNECT_TIMEOUT_MS);
  if (rawConnectTimeout) {
    const timeoutNum = Number.parseInt(rawConnectTimeout, 10);
    if (!/^\d+$/.test(rawConnectTimeout) || timeoutNum < 1000 || timeoutNum > 60000) {
      errors.push("MONGODB_CONNECT_TIMEOUT_MS must be an integer between 1000 and 60000.");
    }
  }

  const rawSelectionTimeout = cleanEnv(process.env.MONGODB_SERVER_SELECTION_TIMEOUT_MS);
  if (rawSelectionTimeout) {
    const timeoutNum = Number.parseInt(rawSelectionTimeout, 10);
    if (!/^\d+$/.test(rawSelectionTimeout) || timeoutNum < 1000 || timeoutNum > 60000) {
      errors.push(
        "MONGODB_SERVER_SELECTION_TIMEOUT_MS must be an integer between 1000 and 60000."
      );
    }
  }

  const rawSessionTtl = cleanEnv(process.env.SESSION_TTL_HOURS);
  if (rawSessionTtl) {
    const hours = Number(rawSessionTtl);
    if (!Number.isFinite(hours) || hours <= 0 || hours > 168) {
      errors.push("SESSION_TTL_HOURS must be a number greater than 0 and at most 168.");
    }
  }

  const mongoUri = getMongoUri();
  if (mongoUri && !/^mongodb(\+srv)?:\/\//.test(mongoUri)) {
    errors.push('MONGODB_URI must start with "mongodb://" or "mongodb+srv://".');
  }

  if (isProduction()) {
    const sessionSecret = cleanEnv(process.env.SESSION_SECRET);
    if (!sessionSecret) {
      errors.push(
        `SESSION_SECRET is required in production (minimum ${MIN_PRODUCTION_SESSION_SECRET_LENGTH} characters).`
      );
    } else if (sessionSecret.length < MIN_PRODUCTION_SESSION_SECRET_LENGTH) {
      errors.push(
        `SESSION_SECRET must be at least ${MIN_PRODUCTION_SESSION_SECRET_LENGTH} characters long in production.`
      );
    }

    if (!mongoUri) {
      console.warn(
        "[Config] Warning: MONGODB_URI is not set in production. Database-backed APIs will return 503 until configured."
      );
    }

    const siteUrl = cleanEnv(process.env.SITE_URL);
    if (!siteUrl || !/^https?:\/\//i.test(siteUrl)) {
      console.warn(
        "[Config] Warning: SITE_URL is not set to a full https:// origin (e.g. https://lsllogistics.in). Set SITE_URL in .env for canonical sitemap and robots.txt generation."
      );
    }
  }

  if (errors.length > 0) {
    throw new Error(`Invalid server environment configuration:\n- ${errors.join("\n- ")}`);
  }
}
