import type { NextFunction, Request, Response } from "express";
import { ObjectId, type Db } from "mongodb";
import type { AdminRole } from "../config/env.ts";
import { verifySessionToken, type SessionPayload } from "../auth/session.ts";
import type { AdminUserDocument } from "../auth/bootstrapAdmin.ts";
import { DatabaseNotConfiguredError, DatabaseUnavailableError, getDb } from "../db/mongo.ts";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  jti: string;
  exp: number;
}

declare module "express-serve-static-core" {
  interface Request {
    adminUser?: AuthenticatedAdmin;
  }
}

export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
}

export function noStoreHeaders(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader("Cache-Control", "no-store, private");
  res.setHeader("Pragma", "no-cache");
  next();
}

function hasUnsafeMongoKey(value: unknown, depth = 0): boolean {
  if (depth > 8 || value === null || value === undefined) return false;
  if (Array.isArray(value)) {
    return value.some((item) => hasUnsafeMongoKey(item, depth + 1));
  }
  if (typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (key.startsWith("$") || key.includes(".") || key === "__proto__" || key === "constructor") {
        return true;
      }
      if (hasUnsafeMongoKey(nested, depth + 1)) {
        return true;
      }
    }
  }
  return false;
}

export function rejectMongoOperators(req: Request, res: Response, next: NextFunction): void {
  if (hasUnsafeMongoKey(req.body) || hasUnsafeMongoKey(req.query)) {
    res.status(400).json({ error: "Invalid request payload." });
    return;
  }
  next();
}

interface RateBucket {
  timestamps: number[];
}

export function createRateLimiter(options: {
  windowMs: number;
  maxRequests: number;
  message: string;
}) {
  const buckets = new Map<string, RateBucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const cutoff = now - options.windowMs;

    const bucket = buckets.get(ip) ?? { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff);

    if (bucket.timestamps.length >= options.maxRequests) {
      res.status(429).json({ error: options.message });
      return;
    }

    bucket.timestamps.push(now);
    buckets.set(ip, bucket);

    if (buckets.size > 5000) {
      for (const [key, b] of buckets.entries()) {
        if (b.timestamps.every((ts) => ts <= cutoff)) {
          buckets.delete(key);
        }
      }
    }

    next();
  };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || typeof header !== "string") return null;
  if (!header.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  return token || null;
}

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  const payload: SessionPayload | null = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: "Session expired or invalid. Please sign in again." });
    return;
  }

  try {
    const db = await getDb();
    let userId: ObjectId;
    try {
      userId = ObjectId.createFromHexString(payload.sub);
    } catch {
      res.status(401).json({ error: "Invalid session subject." });
      return;
    }

    const user = await db
      .collection<AdminUserDocument>("admin_users")
      .findOne({ _id: userId }, { projection: { passwordHash: 0, passwordSalt: 0 } });

    if (!user || !user.isActive) {
      res.status(401).json({ error: "Admin account is inactive or no longer exists." });
      return;
    }

    req.adminUser = {
      id: user._id!.toHexString(),
      email: user.email,
      name: user.name,
      role: user.role,
      jti: payload.jti,
      exp: payload.exp,
    };

    next();
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to verify session." });
  }
}

export function requireRole(...allowedRoles: AdminRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.adminUser) {
      res.status(401).json({ error: "Authentication required." });
      return;
    }
    if (!allowedRoles.includes(req.adminUser.role)) {
      res.status(403).json({ error: "You do not have permission to perform this action." });
      return;
    }
    next();
  };
}

export async function recordAuditLog(
  db: Db,
  entry: {
    actorId: string;
    actorEmail: string;
    action: string;
    resourceType: string;
    resourceId: string;
    metadata?: Record<string, unknown>;
  }
): Promise<void> {
  try {
    await db.collection("audit_logs").insertOne({
      ...entry,
      metadata: entry.metadata ?? {},
      createdAt: new Date(),
    });
  } catch (err) {
    console.error("[AuditLog] Failed to record audit entry:", err instanceof Error ? err.message : "unknown");
  }
}
