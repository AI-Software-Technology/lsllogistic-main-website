import crypto from "node:crypto";
import { getSessionSecret, getSessionTtlSeconds, type AdminRole } from "../config/env.ts";

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  role: AdminRole;
  jti: string;
  iat: number;
  exp: number;
}

const revokedTokens = new Map<string, number>();

function cleanupRevokedTokens(): void {
  const nowSec = Math.floor(Date.now() / 1000);
  for (const [jti, exp] of revokedTokens.entries()) {
    if (exp <= nowSec) {
      revokedTokens.delete(jti);
    }
  }
}

function signSegment(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(user: {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}): { token: string; payload: SessionPayload } {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    jti: crypto.randomUUID(),
    iat: nowSec,
    exp: nowSec + getSessionTtlSeconds(),
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signSegment(encodedPayload);
  return {
    token: `${encodedPayload}.${signature}`,
    payload,
  };
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = signSegment(encodedPayload);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (providedBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  try {
    const raw = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const parsed = JSON.parse(raw) as SessionPayload;
    const nowSec = Math.floor(Date.now() / 1000);

    if (
      !parsed ||
      typeof parsed.sub !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.role !== "string" ||
      typeof parsed.jti !== "string" ||
      typeof parsed.exp !== "number"
    ) {
      return null;
    }

    if (parsed.exp <= nowSec) {
      return null;
    }

    cleanupRevokedTokens();
    if (revokedTokens.has(parsed.jti)) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

export function revokeSessionToken(jti: string, exp: number): void {
  cleanupRevokedTokens();
  revokedTokens.set(jti, exp);
}
