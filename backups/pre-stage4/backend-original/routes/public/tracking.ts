import { Router } from "express";
import { DatabaseNotConfiguredError, DatabaseUnavailableError, getDb } from "../../db/mongo.ts";
import { createRateLimiter } from "../../middleware/security.ts";
import { normalizeAwb } from "../../services/awb.ts";

const router = Router();

const publicTrackingRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 60,
  message: "Too many tracking requests. Please wait a moment and try again.",
});

router.get("/:awb", publicTrackingRateLimiter, async (req, res) => {
  const rawAwb = Array.isArray(req.params.awb) ? req.params.awb[0] : req.params.awb ?? "";
  const normalized = normalizeAwb(rawAwb);

  if (!normalized || normalized.length > 60) {
    res.status(400).json({ error: "Please enter a valid AWB number." });
    return;
  }

  try {
    const db = await getDb();

    // Strict allowlist projection: never fetch or expose customer PII or internal notes.
    const order = await db.collection("orders").findOne(
      { awbNumberNormalized: normalized },
      {
        projection: {
          _id: 0,
          orderId: 1,
          awbNumber: 1,
          status: 1,
          shipmentType: 1,
          shipmentDate: 1,
          origin: 1,
          destination: 1,
          currentLocation: 1,
          estimatedDelivery: 1,
          lastUpdated: 1,
        },
      }
    );

    if (!order) {
      res.setHeader("Cache-Control", "no-store");
      res.status(404).json({ error: "No shipment found for that AWB number." });
      return;
    }

    const orderId = String(order.orderId ?? "");

    // Chronological event history (oldest -> latest) with strict public projection.
    const events = await db
      .collection("shipment_events")
      .find(
        { orderId },
        {
          projection: {
            _id: 0,
            label: 1,
            when: 1,
            note: 1,
            location: 1,
          },
        }
      )
      .sort({ eventEpoch: 1, _id: 1 })
      .toArray();

    res.setHeader("Cache-Control", "no-store");
    res.json({
      shipment: {
        id: orderId,
        awbNumber: String(order.awbNumber ?? ""),
        status: String(order.status ?? "Order Received"),
        shipmentType: String(order.shipmentType ?? ""),
        shipmentDate: String(order.shipmentDate ?? ""),
        origin: String(order.origin ?? ""),
        destination: String(order.destination ?? ""),
        currentLocation: String(order.currentLocation ?? ""),
        estimatedDelivery: String(order.estimatedDelivery ?? ""),
        lastUpdated: String(order.lastUpdated ?? ""),
        history: events.map((ev) => ({
          label: String(ev.label ?? ""),
          when: String(ev.when ?? ""),
          note: String(ev.note ?? ""),
          ...(ev.location ? { location: String(ev.location) } : {}),
        })),
      },
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to look up shipment tracking right now." });
  }
});

export default router;
