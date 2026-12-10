import { Router } from "express";
import { z } from "zod";
import { DatabaseNotConfiguredError, DatabaseUnavailableError, getDb } from "../../db/mongo.ts";
import { recordAuditLog, requireAuth, requireRole } from "../../middleware/security.ts";
import {
  addDaysIst,
  formatIstDate,
  formatIstDateTime,
  generateUniqueAwb,
  generateUniqueOrderId,
  isAwbTaken,
  normalizeAwb,
} from "../../services/awb.ts";
import { logDeferredNotification } from "../../services/notifications.ts";

const router = Router();

router.use(requireAuth);

const ALLOWED_SHIPMENT_STATUSES = [
  "Order Received",
  "Shipment Confirmed",
  "Pickup Completed",
  "In Transit",
  "Arrived at Hub",
  "Customs Clearance",
  "Out for Delivery",
  "Delivered",
  "Delayed",
  "Cancelled",
] as const;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function serializeOrder(
  doc: Record<string, unknown>,
  events: Record<string, unknown>[] = []
) {
  return {
    id: String(doc.orderId ?? ""),
    enquiryId: String(doc.enquiryId ?? ""),
    awbNumber: String(doc.awbNumber ?? ""),
    customerName: String(doc.customerName ?? ""),
    companyName: String(doc.companyName ?? ""),
    email: String(doc.email ?? ""),
    phone: String(doc.phone ?? ""),
    serviceSlug: String(doc.serviceSlug ?? ""),
    serviceName: String(doc.serviceName ?? ""),
    status: String(doc.status ?? "Order Received"),
    shipmentType: String(doc.shipmentType ?? ""),
    shipmentDate: String(doc.shipmentDate ?? ""),
    origin: String(doc.origin ?? ""),
    destination: String(doc.destination ?? ""),
    currentLocation: String(doc.currentLocation ?? ""),
    estimatedDelivery: String(doc.estimatedDelivery ?? ""),
    lastUpdated: String(doc.lastUpdated ?? ""),
    lastUpdatedEpoch: Number(doc.lastUpdatedEpoch ?? 0),
    cargoType: String(doc.cargoType ?? ""),
    weight: String(doc.weight ?? ""),
    packageDetails: String(doc.packageDetails ?? ""),
    notes: String(doc.notes ?? ""),
    isTestData: Boolean(doc.isTestData),
    history: events.map((ev) => ({
      label: String(ev.label ?? ""),
      when: String(ev.when ?? ""),
      note: String(ev.note ?? ""),
      location: ev.location ? String(ev.location) : undefined,
    })),
  };
}

// --- AWB Generation & Availability Check ------------------------------------

router.post(
  "/awb/generate",
  requireRole("super_admin", "operations_manager"),
  async (_req, res) => {
    try {
      const db = await getDb();
      const awbNumber = await generateUniqueAwb(db);
      res.json({ awbNumber });
    } catch (err) {
      if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
        res.status(503).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: "Unable to generate a unique AWB number." });
    }
  }
);

router.get("/awb/check", async (req, res) => {
  const rawAwb = typeof req.query.awb === "string" ? req.query.awb : "";
  const excludeOrderId =
    typeof req.query.excludeOrderId === "string" ? req.query.excludeOrderId.trim() : undefined;
  const normalized = normalizeAwb(rawAwb);

  if (!normalized) {
    res.status(400).json({ error: "AWB number is required." });
    return;
  }

  try {
    const db = await getDb();
    const taken = await isAwbTaken(db, normalized, excludeOrderId);
    res.json({ available: !taken, normalized });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to validate AWB availability." });
  }
});

// --- Orders Listing & Detail ------------------------------------------------

router.get("/orders", async (req, res) => {
  const status = typeof req.query.status === "string" ? req.query.status.trim() : "All";
  const service = typeof req.query.service === "string" ? req.query.service.trim() : "All";
  const testFilter = typeof req.query.testFilter === "string" ? req.query.testFilter.trim() : "all";
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";

  try {
    const db = await getDb();
    const ordersCol = db.collection("orders");

    const filter: Record<string, unknown> = {};
    if (status && status !== "All") {
      filter.status = status;
    }
    if (service && service !== "All") {
      filter.serviceName = service;
    }
    if (testFilter === "live") {
      filter.isTestData = { $ne: true };
    } else if (testFilter === "test") {
      filter.isTestData = true;
    }
    if (q) {
      const regex = new RegExp(escapeRegex(q), "i");
      filter.$or = [
        { orderId: regex },
        { awbNumber: regex },
        { enquiryId: regex },
        { customerName: regex },
        { companyName: regex },
        { serviceName: regex },
        { origin: regex },
        { destination: regex },
        { currentLocation: regex },
        { status: regex },
      ];
    }

    const [docs, distinctServices] = await Promise.all([
      ordersCol.find(filter).sort({ lastUpdatedEpoch: -1 }).limit(300).toArray(),
      ordersCol.distinct("serviceName"),
    ]);

    res.json({
      orders: docs.map((d) => serializeOrder(d as Record<string, unknown>)),
      services: distinctServices.filter((s): s is string => typeof s === "string" && s.length > 0),
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to load orders." });
  }
});

router.get("/orders/:orderId", async (req, res) => {
  const orderId = (Array.isArray(req.params.orderId) ? req.params.orderId[0] : req.params.orderId ?? "").trim();
  if (!orderId) {
    res.status(400).json({ error: "Order ID is required." });
    return;
  }

  try {
    const db = await getDb();
    const doc = await db.collection("orders").findOne({ orderId });
    if (!doc) {
      res.status(404).json({ error: "Order not found." });
      return;
    }

    const events = await db
      .collection("shipment_events")
      .find({ orderId })
      .sort({ eventEpoch: 1, _id: 1 })
      .toArray();

    res.json({
      order: serializeOrder(
        doc as Record<string, unknown>,
        events as Record<string, unknown>[]
      ),
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to load order details." });
  }
});

// --- Order Creation (From Accepted Enquiry OR Direct Manual Booking) --------

const createOrderSchema = z.object({
  enquiryId: z.string().trim().max(40).optional().default(""),
  awbNumber: z.string().trim().max(60).optional().default(""),
  customerName: z.string().trim().max(120).optional().default(""),
  companyName: z.string().trim().max(140).optional().default(""),
  email: z.string().trim().max(180).optional().default(""),
  phone: z.string().trim().max(40).optional().default(""),
  serviceSlug: z.string().trim().max(100).optional().default(""),
  serviceName: z.string().trim().max(140).optional().default(""),
  origin: z.string().trim().max(160).optional().default(""),
  destination: z.string().trim().max(160).optional().default(""),
  shipmentType: z.string().trim().min(2, "Please enter the shipment type.").max(140),
  shipmentDate: z.string().trim().max(60).optional().default(""),
  estimatedDelivery: z.string().trim().max(60).optional().default(""),
  currentLocation: z.string().trim().min(2, "Please enter the current location.").max(160),
  cargoType: z.string().trim().min(2, "Please enter the cargo type.").max(140),
  weight: z.string().trim().max(80).optional().default(""),
  packageDetails: z.string().trim().max(240).optional().default(""),
  notes: z.string().trim().max(500).optional().default(""),
});

router.post(
  "/orders",
  requireRole("super_admin", "operations_manager"),
  async (req, res) => {
    const parsed = createOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid order details." });
      return;
    }

    const input = parsed.data;

    try {
      const db = await getDb();
      const enquiriesCol = db.collection("enquiries");
      const ordersCol = db.collection("orders");
      const eventsCol = db.collection("shipment_events");

      let linkedEnquiry: Record<string, unknown> | null = null;
      if (input.enquiryId) {
        linkedEnquiry = (await enquiriesCol.findOne({
          enquiryId: input.enquiryId,
        })) as Record<string, unknown> | null;

        if (!linkedEnquiry) {
          res.status(404).json({ error: "Linked enquiry was not found." });
          return;
        }
        if (linkedEnquiry.status !== "Accepted") {
          res.status(400).json({ error: "Only Accepted enquiries can be converted into an order." });
          return;
        }
        if (linkedEnquiry.orderId) {
          res.status(409).json({
            error: `Order ${String(linkedEnquiry.orderId)} already exists for this enquiry.`,
          });
          return;
        }
        const existingOrderForEnquiry = await ordersCol.findOne({ enquiryId: input.enquiryId });
        if (existingOrderForEnquiry) {
          res.status(409).json({
            error: `Order ${String(existingOrderForEnquiry.orderId)} already exists for this enquiry.`,
          });
          return;
        }
      } else {
        if (!input.customerName || input.customerName.length < 2) {
          res.status(400).json({ error: "Customer name is required for manual orders." });
          return;
        }
        if (!input.origin) {
          res.status(400).json({ error: "Origin is required for manual orders." });
          return;
        }
        if (!input.destination) {
          res.status(400).json({ error: "Destination is required for manual orders." });
          return;
        }
      }

      const finalAwb = input.awbNumber.trim()
        ? input.awbNumber.trim()
        : await generateUniqueAwb(db);
      const awbNormalized = normalizeAwb(finalAwb);

      if (await isAwbTaken(db, awbNormalized)) {
        res.status(409).json({
          error: "This AWB number is already assigned to another order. Please use a unique AWB number.",
        });
        return;
      }

      const orderId = await generateUniqueOrderId(db);
      const now = new Date();
      const stamp = formatIstDateTime(now);
      const epoch = now.getTime();
      const isTestData = Boolean(linkedEnquiry?.isTestData);

      const orderDoc = {
        orderId,
        enquiryId: input.enquiryId || "",
        awbNumber: finalAwb,
        awbNumberNormalized: awbNormalized,
        customerName: input.customerName || String(linkedEnquiry?.customerName ?? ""),
        companyName: input.companyName || String(linkedEnquiry?.companyName ?? ""),
        email: (input.email || String(linkedEnquiry?.email ?? "")).toLowerCase(),
        phone: input.phone || String(linkedEnquiry?.phone ?? ""),
        serviceSlug: input.serviceSlug || String(linkedEnquiry?.serviceSlug ?? ""),
        serviceName: input.serviceName || String(linkedEnquiry?.serviceName ?? input.shipmentType),
        status: "Order Received",
        shipmentType: input.shipmentType,
        shipmentDate: input.shipmentDate || formatIstDate(now),
        origin: input.origin || String(linkedEnquiry?.origin ?? ""),
        destination: input.destination || String(linkedEnquiry?.destination ?? ""),
        currentLocation: input.currentLocation,
        estimatedDelivery: input.estimatedDelivery || addDaysIst(now, 7),
        lastUpdated: stamp,
        lastUpdatedEpoch: epoch,
        cargoType: input.cargoType,
        weight: input.weight,
        packageDetails: input.packageDetails,
        notes: input.notes,
        isTestData,
        createdAt: now,
        updatedAt: now,
      };

      try {
        await ordersCol.insertOne(orderDoc);
      } catch (insertErr: unknown) {
        const code = (insertErr as { code?: number })?.code;
        if (code === 11000) {
          res.status(409).json({
            error: "This AWB number or Order ID is already in use. Please try again.",
          });
          return;
        }
        throw insertErr;
      }

      const initialEvent = {
        orderId,
        awbNumber: finalAwb,
        awbNumberNormalized: awbNormalized,
        label: "Order Received",
        when: stamp,
        note: linkedEnquiry
          ? `Order created from enquiry ${input.enquiryId}.`
          : `Shipment order ${orderId} created directly by operations.`,
        location: orderDoc.currentLocation,
        updatedBy: req.adminUser!.email,
        eventEpoch: epoch,
        isTestData,
        createdAt: now,
      };

      await eventsCol.insertOne(initialEvent);

      if (linkedEnquiry) {
        await enquiriesCol.updateOne(
          { enquiryId: input.enquiryId },
          { $set: { orderId, status: "Accepted", updatedAt: now } }
        );
      }

      await recordAuditLog(db, {
        actorId: req.adminUser!.id,
        actorEmail: req.adminUser!.email,
        action: "order.created",
        resourceType: "order",
        resourceId: orderId,
        metadata: { awbNumber: finalAwb, enquiryId: input.enquiryId || null },
      });

      await logDeferredNotification(db, {
        eventType: "order_created",
        recipientEmail: orderDoc.email,
        recipientName: orderDoc.customerName,
        subject: `Order Confirmed (${orderId}) — AWB ${finalAwb} | LSL Logistics Network`,
        resourceType: "order",
        resourceId: orderId,
        awbNumber: finalAwb,
        payload: {
          serviceName: orderDoc.serviceName,
          origin: orderDoc.origin,
          destination: orderDoc.destination,
          estimatedDelivery: orderDoc.estimatedDelivery,
          status: orderDoc.status,
        },
        isTestData,
      });

      res.status(201).json({
        order: serializeOrder(orderDoc, [initialEvent]),
      });
    } catch (err) {
      if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
        res.status(503).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: "Unable to create order. Please try again." });
    }
  }
);

// --- Order Update (Status, AWB, Location, ETA, Notes) -----------------------

const updateOrderSchema = z.object({
  status: z.enum(ALLOWED_SHIPMENT_STATUSES).optional(),
  awbNumber: z.string().trim().min(3, "AWB number is required.").max(60).optional(),
  currentLocation: z.string().trim().min(2, "Current location is required.").max(160).optional(),
  estimatedDelivery: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(500).optional(),
});

router.patch(
  "/orders/:orderId",
  requireRole("super_admin", "operations_manager"),
  async (req, res) => {
    const orderId = (Array.isArray(req.params.orderId) ? req.params.orderId[0] : req.params.orderId ?? "").trim();
    const parsed = updateOrderSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid order update." });
      return;
    }

    const patch = parsed.data;

    try {
      const db = await getDb();
      const ordersCol = db.collection("orders");
      const eventsCol = db.collection("shipment_events");

      const existing = (await ordersCol.findOne({ orderId })) as Record<string, unknown> | null;
      if (!existing) {
        res.status(404).json({ error: "Order not found." });
        return;
      }

      const nextAwb = patch.awbNumber ? patch.awbNumber.trim() : String(existing.awbNumber ?? "");
      const nextAwbNorm = normalizeAwb(nextAwb);

      if (nextAwbNorm !== String(existing.awbNumberNormalized ?? "")) {
        const taken = await isAwbTaken(db, nextAwbNorm, orderId);
        if (taken) {
          res.status(409).json({
            error: "That AWB number is already assigned to another order.",
          });
          return;
        }
      }

      const now = new Date();
      const stamp = formatIstDateTime(now);
      const epoch = now.getTime();
      const nextStatus = patch.status ?? String(existing.status ?? "Order Received");
      const nextLocation = patch.currentLocation ?? String(existing.currentLocation ?? "");
      const nextEta =
        patch.estimatedDelivery !== undefined
          ? patch.estimatedDelivery
          : String(existing.estimatedDelivery ?? "");
      const nextNotes = patch.notes !== undefined ? patch.notes : String(existing.notes ?? "");

      const updatedDoc = await ordersCol.findOneAndUpdate(
        { orderId },
        {
          $set: {
            status: nextStatus,
            awbNumber: nextAwb,
            awbNumberNormalized: nextAwbNorm,
            currentLocation: nextLocation,
            estimatedDelivery: nextEta,
            notes: nextNotes,
            lastUpdated: stamp,
            lastUpdatedEpoch: epoch,
            updatedAt: now,
          },
        },
        { returnDocument: "after" }
      );

      if (nextAwbNorm !== String(existing.awbNumberNormalized ?? "")) {
        await eventsCol.updateMany(
          { orderId },
          { $set: { awbNumber: nextAwb, awbNumberNormalized: nextAwbNorm } }
        );
      }

      const previousStatus = String(existing.status ?? "");
      const statusChanged = Boolean(patch.status && patch.status !== previousStatus);

      if (statusChanged) {
        const publicEventNote = nextLocation
          ? `Shipment status updated to ${nextStatus} at ${nextLocation}.`
          : `Shipment status updated to ${nextStatus}.`;

        await eventsCol.insertOne({
          orderId,
          awbNumber: nextAwb,
          awbNumberNormalized: nextAwbNorm,
          label: nextStatus,
          when: stamp,
          note: publicEventNote,
          location: nextLocation,
          updatedBy: req.adminUser!.email,
          eventEpoch: epoch,
          isTestData: Boolean(existing.isTestData),
          createdAt: now,
        });
      }

      const events = await eventsCol
        .find({ orderId })
        .sort({ eventEpoch: 1, _id: 1 })
        .toArray();

      await recordAuditLog(db, {
        actorId: req.adminUser!.id,
        actorEmail: req.adminUser!.email,
        action: "order.updated",
        resourceType: "order",
        resourceId: orderId,
        metadata: {
          previousStatus,
          newStatus: nextStatus,
          awbNumber: nextAwb,
        },
      });

      if (statusChanged) {
        await logDeferredNotification(db, {
          eventType: "shipment_status_updated",
          recipientEmail: String(existing.email ?? ""),
          recipientName: String(existing.customerName ?? ""),
          subject: `Shipment Update (AWB ${nextAwb}): ${nextStatus} | LSL Logistics Network`,
          resourceType: "order",
          resourceId: orderId,
          awbNumber: nextAwb,
          payload: {
            previousStatus,
            newStatus: nextStatus,
            currentLocation: nextLocation,
            estimatedDelivery: nextEta,
            origin: String(existing.origin ?? ""),
            destination: String(existing.destination ?? ""),
          },
          isTestData: Boolean(existing.isTestData),
        });
      }

      res.json({
        order: serializeOrder(
          (updatedDoc ?? existing) as Record<string, unknown>,
          events as Record<string, unknown>[]
        ),
      });
    } catch (err) {
      if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
        res.status(503).json({ error: err.message });
        return;
      }
      res.status(500).json({ error: "Unable to update order." });
    }
  }
);

export default router;
