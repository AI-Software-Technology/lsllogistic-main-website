import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { DatabaseNotConfiguredError, DatabaseUnavailableError, getDb } from "../DB/mongo.ts";
import { recordAuditLog } from "../Middlewares/security.ts";
import type { AdminUserDocument } from "../Models/types.ts";
import { hashPassword } from "../Utils/password.ts";

const createUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(200),
  role: z.enum(["super_admin", "operations_manager", "viewer"]),
});

const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: z.enum(["super_admin", "operations_manager", "viewer"]).optional(),
  isActive: z.boolean().optional(),
  password: z.string().min(8, "Password must be at least 8 characters.").max(200).optional(),
});

export async function getAdminDashboard(_req: Request, res: Response): Promise<void> {
  try {
    const db = await getDb();
    const enquiriesCol = db.collection("enquiries");
    const ordersCol = db.collection("orders");

    const [
      totalEnquiries,
      newEnquiries,
      acceptedEnquiries,
      rejectedEnquiries,
      testDataEnquiries,
      activeOrders,
      inTransit,
      delivered,
      delayed,
      cancelled,
      testDataOrders,
      recentEnquiries,
      recentOrders,
    ] = await Promise.all([
      enquiriesCol.countDocuments(),
      enquiriesCol.countDocuments({ status: "New" }),
      enquiriesCol.countDocuments({ status: "Accepted" }),
      enquiriesCol.countDocuments({ status: "Rejected" }),
      enquiriesCol.countDocuments({ isTestData: true }),
      ordersCol.countDocuments({ status: { $nin: ["Delivered", "Cancelled"] } }),
      ordersCol.countDocuments({ status: "In Transit" }),
      ordersCol.countDocuments({ status: "Delivered" }),
      ordersCol.countDocuments({ status: "Delayed" }),
      ordersCol.countDocuments({ status: "Cancelled" }),
      ordersCol.countDocuments({ isTestData: true }),
      enquiriesCol
        .find(
          {},
          {
            projection: {
              enquiryId: 1,
              customerName: 1,
              serviceName: 1,
              origin: 1,
              destination: 1,
              status: 1,
              submittedAt: 1,
              submittedEpoch: 1,
              isTestData: 1,
            },
          }
        )
        .sort({ submittedEpoch: -1 })
        .limit(8)
        .toArray(),
      ordersCol
        .find(
          {},
          {
            projection: {
              orderId: 1,
              serviceName: 1,
              origin: 1,
              destination: 1,
              status: 1,
              lastUpdated: 1,
              lastUpdatedEpoch: 1,
              isTestData: 1,
            },
          }
        )
        .sort({ lastUpdatedEpoch: -1 })
        .limit(8)
        .toArray(),
    ]);

    const activity = [
      ...recentEnquiries.map((e) => ({
        kind: "enquiry" as const,
        refId: String(e.enquiryId ?? ""),
        title: String(e.customerName ?? ""),
        subtitle: `${String(e.serviceName ?? "")} • ${String(e.origin ?? "")} → ${String(e.destination ?? "")}`,
        status: String(e.status ?? "New"),
        when: String(e.submittedAt ?? ""),
        epoch: Number(e.submittedEpoch ?? 0),
        link: `/admin/enquiries/${String(e.enquiryId ?? "")}`,
        isTestData: Boolean(e.isTestData),
      })),
      ...recentOrders.map((o) => ({
        kind: "order" as const,
        refId: String(o.orderId ?? ""),
        title: `Order ${String(o.orderId ?? "")}`,
        subtitle: `${String(o.serviceName ?? "")} • ${String(o.origin ?? "")} → ${String(o.destination ?? "")}`,
        status: String(o.status ?? "Order Received"),
        when: String(o.lastUpdated ?? ""),
        epoch: Number(o.lastUpdatedEpoch ?? 0),
        link: `/admin/orders/${String(o.orderId ?? "")}`,
        isTestData: Boolean(o.isTestData),
      })),
    ]
      .sort((a, b) => b.epoch - a.epoch)
      .slice(0, 8);

    res.json({
      stats: {
        totalEnquiries,
        newEnquiries,
        acceptedEnquiries,
        rejectedEnquiries,
        activeOrders,
        inTransit,
        delivered,
        delayed,
        cancelled,
        testDataEnquiries,
        testDataOrders,
      },
      activity,
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to load dashboard overview." });
  }
}

export async function listAdminUsers(_req: Request, res: Response): Promise<void> {
  try {
    const db = await getDb();
    const docs = await db
      .collection<AdminUserDocument>("admin_users")
      .find({}, { projection: { passwordHash: 0, passwordSalt: 0 } })
      .sort({ createdAt: -1 })
      .toArray();

    res.json({
      users: docs.map((u) => ({
        id: u._id!.toHexString(),
        email: u.email,
        name: u.name,
        role: u.role,
        isActive: u.isActive,
        isBootstrapAccount: Boolean(u.isBootstrapAccount),
        lastLoginAt: u.lastLoginAt ? u.lastLoginAt.toISOString() : null,
        createdAt: u.createdAt ? u.createdAt.toISOString() : null,
      })),
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to fetch admin users." });
  }
}

export async function createAdminUser(req: Request, res: Response): Promise<void> {
  const parsed = createUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid user details." });
    return;
  }

  try {
    const db = await getDb();
    const users = db.collection<AdminUserDocument>("admin_users");
    const email = parsed.data.email.toLowerCase();

    const existing = await users.findOne({ email });
    if (existing) {
      res.status(409).json({ error: "An admin account with this email already exists." });
      return;
    }

    const { salt, hash } = await hashPassword(parsed.data.password);
    const now = new Date();
    const result = await users.insertOne({
      email,
      name: parsed.data.name,
      passwordHash: hash,
      passwordSalt: salt,
      role: parsed.data.role,
      isActive: true,
      isBootstrapAccount: false,
      lastLoginAt: null,
      createdAt: now,
      updatedAt: now,
    });

    const newId = result.insertedId.toHexString();
    await recordAuditLog(db, {
      actorId: req.adminUser!.id,
      actorEmail: req.adminUser!.email,
      action: "admin.user_created",
      resourceType: "admin_user",
      resourceId: newId,
      metadata: { email, role: parsed.data.role },
    });

    res.status(201).json({
      user: {
        id: newId,
        email,
        name: parsed.data.name,
        role: parsed.data.role,
        isActive: true,
        isBootstrapAccount: false,
        lastLoginAt: null,
        createdAt: now.toISOString(),
      },
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to create admin user." });
  }
}

export async function updateAdminUser(req: Request, res: Response): Promise<void> {
  const parsed = updateUserSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid update payload." });
    return;
  }

  const rawId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  let targetId: ObjectId;
  try {
    if (!rawId) throw new Error("missing");
    targetId = ObjectId.createFromHexString(rawId);
  } catch {
    res.status(400).json({ error: "Invalid user ID." });
    return;
  }

  if (targetId.toHexString() === req.adminUser!.id) {
    if (parsed.data.isActive === false) {
      res.status(400).json({ error: "You cannot deactivate your own account." });
      return;
    }
    if (parsed.data.role && parsed.data.role !== "super_admin") {
      res.status(400).json({ error: "You cannot remove your own Super Admin role." });
      return;
    }
  }

  try {
    const db = await getDb();
    const users = db.collection<AdminUserDocument>("admin_users");

    const updateSet: Record<string, unknown> = { updatedAt: new Date() };
    if (parsed.data.name !== undefined) updateSet.name = parsed.data.name;
    if (parsed.data.role !== undefined) updateSet.role = parsed.data.role;
    if (parsed.data.isActive !== undefined) updateSet.isActive = parsed.data.isActive;
    if (parsed.data.password) {
      const { salt, hash } = await hashPassword(parsed.data.password);
      updateSet.passwordSalt = salt;
      updateSet.passwordHash = hash;
    }

    const updated = await users.findOneAndUpdate(
      { _id: targetId },
      { $set: updateSet },
      { returnDocument: "after", projection: { passwordHash: 0, passwordSalt: 0 } }
    );

    if (!updated) {
      res.status(404).json({ error: "Admin user not found." });
      return;
    }

    await recordAuditLog(db, {
      actorId: req.adminUser!.id,
      actorEmail: req.adminUser!.email,
      action: "admin.user_updated",
      resourceType: "admin_user",
      resourceId: updated._id!.toHexString(),
      metadata: {
        role: updated.role,
        isActive: updated.isActive,
        passwordReset: Boolean(parsed.data.password),
      },
    });

    res.json({
      user: {
        id: updated._id!.toHexString(),
        email: updated.email,
        name: updated.name,
        role: updated.role,
        isActive: updated.isActive,
        isBootstrapAccount: Boolean(updated.isBootstrapAccount),
        lastLoginAt: updated.lastLoginAt ? updated.lastLoginAt.toISOString() : null,
        createdAt: updated.createdAt ? updated.createdAt.toISOString() : null,
      },
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to update admin user." });
  }
}
