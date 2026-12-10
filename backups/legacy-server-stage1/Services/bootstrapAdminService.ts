import type { Db } from "mongodb";
import { getEnvAdminConfig } from "../Config/env.ts";
import type { AdminUserDocument } from "../Models/types.ts";
import { hashPassword, verifyPassword } from "../Utils/password.ts";

export type { AdminUserDocument };

export async function syncEnvBootstrapAdmin(db: Db): Promise<boolean> {
  const envAdmin = getEnvAdminConfig();
  if (!envAdmin) {
    return false;
  }

  const users = db.collection<AdminUserDocument>("admin_users");
  const existing = await users.findOne({ email: envAdmin.email });
  const now = new Date();

  if (!existing) {
    const { salt, hash } = await hashPassword(envAdmin.password);
    await users.insertOne({
      email: envAdmin.email,
      name: envAdmin.name,
      passwordHash: hash,
      passwordSalt: salt,
      role: "super_admin",
      isActive: true,
      isBootstrapAccount: true,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    });
    return true;
  }

  const passwordMatches = await verifyPassword(
    envAdmin.password,
    existing.passwordSalt,
    existing.passwordHash
  );

  if (
    !passwordMatches ||
    existing.role !== "super_admin" ||
    !existing.isActive ||
    existing.name !== envAdmin.name
  ) {
    const { salt, hash } = passwordMatches
      ? { salt: existing.passwordSalt, hash: existing.passwordHash }
      : await hashPassword(envAdmin.password);

    await users.updateOne(
      { _id: existing._id },
      {
        $set: {
          name: envAdmin.name,
          passwordHash: hash,
          passwordSalt: salt,
          role: "super_admin",
          isActive: true,
          isBootstrapAccount: true,
          updatedAt: now,
        },
      }
    );
  }

  return true;
}
