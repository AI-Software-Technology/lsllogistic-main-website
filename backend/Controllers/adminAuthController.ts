import type { Request, Response } from "express";
import { z } from "zod";
import { getEnvAdminConfig } from "../Config/env.ts";
import {
  checkMongoHealth,
  DatabaseNotConfiguredError,
  DatabaseUnavailableError,
  getDb,
} from "../DB/mongo.ts";
import { recordAuditLog } from "../Middlewares/security.ts";
import type { AdminUserDocument } from "../Models/types.ts";
import { hashPassword, verifyPassword } from "../Utils/password.ts";
import { createSessionToken, revokeSessionToken } from "../Utils/session.ts";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password.").max(200),
});

const initialSetupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long.")
    .max(200),
});

export async function getAuthStatus(_req: Request, res: Response): Promise<void> {
  const health = await checkMongoHealth();
  const envAdminConfigured = getEnvAdminConfig() !== null;

  if (!health.configured || !health.connected) {
    res.json({
      databaseConfigured: health.configured,
      databaseConnected: health.connected,
      connectionHint: health.hint,
      envAdminConfigured,
      needsInitialSetup: false,
    });
    return;
  }

  try {
    const db = await getDb();
    const adminCount = await db.collection<AdminUserDocument>("admin_users").countDocuments();
    res.json({
      databaseConfigured: true,
      databaseConnected: true,
      connectionHint: null,
      envAdminConfigured,
      needsInitialSetup: !envAdminConfigured && adminCount === 0,
    });
  } catch {
    res.status(503).json({
      databaseConfigured: true,
      databaseConnected: false,
      connectionHint: "network",
      envAdminConfigured,
      needsInitialSetup: false,
    });
  }
}

export async function setupInitialAdmin(req: Request, res: Response): Promise<void> {
  if (getEnvAdminConfig() !== null) {
    res.status(409).json({
      error: "Admin credentials are managed via server environment variables.",
    });
    return;
  }

  const parsed = initialSetupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid input." });
    return;
  }

  try {
    const db = await getDb();
    const users = db.collection<AdminUserDocument>("admin_users");
    const existingCount = await users.countDocuments();
    if (existingCount > 0) {
      res.status(409).json({ error: "Initial admin setup has already been completed." });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const { salt, hash } = await hashPassword(parsed.data.password);
    const now = new Date();

    const insertResult = await users.insertOne({
      email,
      name: parsed.data.name,
      passwordHash: hash,
      passwordSalt: salt,
      role: "super_admin",
      isActive: true,
      isBootstrapAccount: true,
      lastLoginAt: now,
      createdAt: now,
      updatedAt: now,
    });

    const userId = insertResult.insertedId.toHexString();
    const { token } = createSessionToken({
      id: userId,
      email,
      name: parsed.data.name,
      role: "super_admin",
    });

    await recordAuditLog(db, {
      actorId: userId,
      actorEmail: email,
      action: "admin.initial_setup",
      resourceType: "admin_user",
      resourceId: userId,
    });

    res.status(201).json({
      token,
      user: {
        id: userId,
        email,
        name: parsed.data.name,
        role: "super_admin",
      },
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to complete initial admin setup." });
  }
}

export async function loginAdmin(req: Request, res: Response): Promise<void> {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid email or password." });
    return;
  }

  try {
    const db = await getDb();
    const email = parsed.data.email.toLowerCase();
    const users = db.collection<AdminUserDocument>("admin_users");
    const user = await users.findOne({ email });

    if (!user) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordSalt, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid email or password." });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({ error: "This admin account has been deactivated." });
      return;
    }

    const userId = user._id!.toHexString();
    const now = new Date();
    await users.updateOne({ _id: user._id }, { $set: { lastLoginAt: now, updatedAt: now } });

    const { token } = createSessionToken({
      id: userId,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    await recordAuditLog(db, {
      actorId: userId,
      actorEmail: user.email,
      action: "admin.login",
      resourceType: "admin_user",
      resourceId: userId,
    });

    res.json({
      token,
      user: {
        id: userId,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to sign in right now. Please try again." });
  }
}

export function getCurrentAdmin(req: Request, res: Response): void {
  const user = req.adminUser!;
  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    },
  });
}

export async function logoutAdmin(req: Request, res: Response): Promise<void> {
  const user = req.adminUser!;
  revokeSessionToken(user.jti, user.exp);

  try {
    const db = await getDb();
    await recordAuditLog(db, {
      actorId: user.id,
      actorEmail: user.email,
      action: "admin.logout",
      resourceType: "admin_user",
      resourceId: user.id,
    });
  } catch {
    // Non-blocking audit log
  }

  res.json({ ok: true });
}
