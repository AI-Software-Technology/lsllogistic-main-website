import { Router } from "express";
import { z } from "zod";
import { DatabaseNotConfiguredError, DatabaseUnavailableError, getDb } from "../../db/mongo.ts";
import { recordAuditLog, requireAuth, requireRole } from "../../middleware/security.ts";
import { logDeferredNotification } from "../../services/notifications.ts";

const router = Router();

router.use(requireAuth);

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeEnquiry(doc: Record<string, unknown>) {
  return {
    enquiryId: String(doc.enquiryId ?? ""),
    source: (doc.source as "service_page" | "contact_quote" | "home_quote") ?? "service_page",
    customerName: String(doc.customerName ?? ""),
    companyName: String(doc.companyName ?? ""),
    email: String(doc.email ?? ""),
    phone: String(doc.phone ?? ""),
    serviceSlug: String(doc.serviceSlug ?? ""),
    serviceName: String(doc.serviceName ?? ""),
    origin: String(doc.origin ?? ""),
    destination: String(doc.destination ?? ""),
    cargoType: String(doc.cargoType ?? ""),
    details: (doc.details && typeof doc.details === "object" ? doc.details : {}) as Record<string, string>,
    message: String(doc.message ?? ""),
    submittedAt: String(doc.submittedAt ?? ""),
    submittedEpoch: Number(doc.submittedEpoch ?? 0),
    status: String(doc.status ?? "New"),
    orderId: doc.orderId ? String(doc.orderId) : undefined,
    adminNotes: String(doc.adminNotes ?? ""),
    rejectionReason: String(doc.rejectionReason ?? ""),
    isTestData: Boolean(doc.isTestData),
  };
}

router.get("/", async (req, res) => {
  const status = typeof req.query.status === "string" ? req.query.status.trim() : "All";
  const source = typeof req.query.source === "string" ? req.query.source.trim() : "All";
  const testFilter = typeof req.query.testFilter === "string" ? req.query.testFilter.trim() : "all";
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";

  try {
    const db = await getDb();
    const col = db.collection("enquiries");

    const filter: Record<string, unknown> = {};
    if (status && status !== "All") {
      filter.status = status;
    }
    if (source === "service_page") {
      filter.source = "service_page";
    } else if (source === "quote") {
      filter.source = { $in: ["contact_quote", "home_quote"] };
    } else if (source === "contact_quote" || source === "home_quote") {
      filter.source = source;
    }

    if (testFilter === "live") {
      filter.isTestData = { $ne: true };
    } else if (testFilter === "test") {
      filter.isTestData = true;
    }

    if (q) {
      const regex = new RegExp(escapeRegex(q), "i");
      filter.$or = [
        { enquiryId: regex },
        { customerName: regex },
        { companyName: regex },
        { email: regex },
        { phone: regex },
        { serviceName: regex },
        { origin: regex },
        { destination: regex },
        { cargoType: regex },
      ];
    }

    const [docs, allCount, newCount, reviewCount, acceptedCount, rejectedCount, serviceCount, quoteCount] =
      await Promise.all([
        col.find(filter).sort({ submittedEpoch: -1 }).limit(300).toArray(),
        col.countDocuments(),
        col.countDocuments({ status: "New" }),
        col.countDocuments({ status: "Under Review" }),
        col.countDocuments({ status: "Accepted" }),
        col.countDocuments({ status: "Rejected" }),
        col.countDocuments({ source: "service_page" }),
        col.countDocuments({ source: { $in: ["contact_quote", "home_quote"] } }),
      ]);

    res.json({
      enquiries: docs.map((d) => serializeEnquiry(d as Record<string, unknown>)),
      counts: {
        All: allCount,
        New: newCount,
        "Under Review": reviewCount,
        Accepted: acceptedCount,
        Rejected: rejectedCount,
        service_page: serviceCount,
        quote: quoteCount,
      },
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to load enquiries." });
  }
});

router.get("/:enquiryId", async (req, res) => {
  const enquiryId = (Array.isArray(req.params.enquiryId) ? req.params.enquiryId[0] : req.params.enquiryId ?? "").trim();
  if (!enquiryId) {
    res.status(400).json({ error: "Enquiry ID is required." });
    return;
  }

  try {
    const db = await getDb();
    const doc = await db.collection("enquiries").findOne({ enquiryId });
    if (!doc) {
      res.status(404).json({ error: "Enquiry not found." });
      return;
    }
    res.json({ enquiry: serializeEnquiry(doc as Record<string, unknown>) });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to load enquiry details." });
  }
});

const updateStatusSchema = z.object({
  status: z.enum(["New", "Under Review", "Accepted", "Rejected"]),
  rejectionReason: z.string().trim().max(500).optional(),
});

router.patch(
  "/:enquiryId/status",
  requireRole("super_admin", "operations_manager"),
  async (req, res) => {
    const enquiryId = (Array.isArray(req.params.enquiryId) ? req.params.enquiryId[0] : req.params.enquiryId ?? "").trim();
    const parsed = updateStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid status update." });
      return;
    }

    const { status, rejectionReason } = parsed.data;
    if (status === "Rejected" && (!rejectionReason || !rejectionReason.trim())) {
      res.status(400).json({ error: "Please provide a reason for rejecting this enquiry." });
      return;
    }

    try {
      const db = await getDb();
      const col = db.collection("enquiries");
      const existing = await col.findOne({ enquiryId });
      if (!existing) {
        res.status(404).json({ error: "Enquiry not found." });
        return;
      }

      if (existing.orderId && status === "Rejected") {
        res.status(409).json({
          error: `This enquiry is already linked to Order ${String(existing.orderId)} and cannot be rejected.`,
        });
        return;
      }

      const updateSet: Record<string, unknown> = {
        status,
        updatedAt: new Date(),
      };
      if (status === "Rejected") {
        updateSet.rejectionReason = rejectionReason!.trim();
      } else if (status === "Accepted") {
        updateSet.rejectionReason = "";
      }

      const updated = await col.findOneAndUpdate(
        { enquiryId },
        { $set: updateSet },
        { returnDocument: "after" }
      );

      await recordAuditLog(db, {
        actorId: req.adminUser!.id,
        actorEmail: req.adminUser!.email,
        action: "enquiry.status_updated",
        resourceType: "enquiry",
        resourceId: enquiryId,
        metadata: { previousStatus: existing.status, newStatus: status },
      });

      if ((status === "Accepted" || status === "Rejected") && existing.status !== status) {
        await logDeferredNotification(db, {
          eventType: status === "Accepted" ? "enquiry_accepted" : "enquiry_rejected",
          recipientEmail: String(existing.email ?? ""),
          recipientName: String(existing.customerName ?? ""),
          subject:
            status === "Accepted"
              ? `Enquiry Accepted (${enquiryId}) | LSL Logistics Network`
              : `Update on Enquiry ${enquiryId} | LSL Logistics Network`,
          resourceType: "enquiry",
          resourceId: enquiryId,
          payload: {
            previousStatus: String(existing.status ?? ""),
            newStatus: status,
            serviceName: String(existing.serviceName ?? ""),
          },
          isTestData: Boolean(existing.isTestData),
        });
      }

      res.json({ enquiry: serializeEnquiry((updated ?? existing) as Record<string, unknown>) });
    } catch (err) {
      if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
        res.status(503).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: "Unable to update enquiry status." });
    }
  }
);

const updateNotesSchema = z.object({
  adminNotes: z.string().trim().max(1000),
});

router.patch(
  "/:enquiryId/notes",
  requireRole("super_admin", "operations_manager"),
  async (req, res) => {
    const enquiryId = (Array.isArray(req.params.enquiryId) ? req.params.enquiryId[0] : req.params.enquiryId ?? "").trim();
    const parsed = updateNotesSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid notes payload." });
      return;
    }

    try {
      const db = await getDb();
      const updated = await db.collection("enquiries").findOneAndUpdate(
        { enquiryId },
        { $set: { adminNotes: parsed.data.adminNotes, updatedAt: new Date() } },
        { returnDocument: "after" }
      );

      if (!updated) {
        res.status(404).json({ error: "Enquiry not found." });
        return;
      }

      await recordAuditLog(db, {
        actorId: req.adminUser!.id,
        actorEmail: req.adminUser!.email,
        action: "enquiry.notes_updated",
        resourceType: "enquiry",
        resourceId: enquiryId,
      });

      res.json({ enquiry: serializeEnquiry(updated as Record<string, unknown>) });
    } catch (err) {
      if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
        res.status(503).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: "Unable to save admin notes." });
    }
  }
);

export default router;
