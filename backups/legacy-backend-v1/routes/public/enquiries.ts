import { Router } from "express";
import { z } from "zod";
import { DatabaseNotConfiguredError, DatabaseUnavailableError, getDb } from "../../db/mongo.ts";
import { createRateLimiter } from "../../middleware/security.ts";
import { formatIstDateTime, generateUniqueEnquiryId } from "../../services/awb.ts";
import { logDeferredNotification } from "../../services/notifications.ts";

const router = Router();

const publicEnquiryRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 25,
  message: "Too many enquiry submissions. Please wait a few minutes and try again.",
});

const createEnquirySchema = z.object({
  source: z.enum(["service_page", "contact_quote", "home_quote"]).default("contact_quote"),
  customerName: z.string().trim().min(2, "Please enter your full name.").max(120),
  companyName: z.string().trim().max(140).optional().default(""),
  email: z.string().trim().email("Please enter a valid email address.").max(180),
  phone: z.string().trim().max(40).optional().default(""),
  serviceSlug: z.string().trim().max(100).optional().default(""),
  serviceName: z.string().trim().min(2, "Please select a service.").max(140),
  origin: z.string().trim().max(160).optional().default(""),
  destination: z.string().trim().max(160).optional().default(""),
  cargoType: z.string().trim().max(140).optional().default(""),
  details: z.record(z.string().max(80), z.string().trim().max(300)).optional().default({}),
  message: z.string().trim().max(1000).optional().default(""),
  companyAlt: z.string().max(200).optional().default(""),
});

router.post("/", publicEnquiryRateLimiter, async (req, res) => {
  const rawHp =
    typeof req.body?.companyAlt === "string"
      ? req.body.companyAlt
      : typeof req.body?.company_alt === "string"
      ? req.body.company_alt
      : "";

  // Silent honeypot sink for automated spam bots
  if (rawHp.trim().length > 0) {
    res.status(200).json({ ok: true, enquiryId: null });
    return;
  }

  const parsed = createEnquirySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid enquiry details." });
    return;
  }

  const input = parsed.data;

  if (input.source === "service_page") {
    if (!input.phone) {
      res.status(400).json({ error: "Please enter your phone number." });
      return;
    }
    if (!input.origin) {
      res.status(400).json({ error: "Please enter the origin / pickup location." });
      return;
    }
    if (!input.destination) {
      res.status(400).json({ error: "Please enter the destination / delivery location." });
      return;
    }
  } else {
    if (!input.message) {
      res.status(400).json({ error: "Please enter a short message about your requirement." });
      return;
    }
  }

  const sanitizedDetails: Record<string, string> = {};
  const entries = Object.entries(input.details).slice(0, 25);
  for (const [k, v] of entries) {
    const cleanKey = k.trim();
    const cleanVal = v.trim();
    if (cleanKey && cleanVal) {
      sanitizedDetails[cleanKey] = cleanVal;
    }
  }

  try {
    const db = await getDb();
    const enquiryId = await generateUniqueEnquiryId(db);
    const now = new Date();
    const submittedAt = formatIstDateTime(now);
    const submittedEpoch = now.getTime();

    const doc = {
      enquiryId,
      source: input.source,
      customerName: input.customerName,
      companyName: input.companyName,
      email: input.email.toLowerCase(),
      phone: input.phone,
      serviceSlug: input.serviceSlug,
      serviceName: input.serviceName,
      origin: input.origin || "To be confirmed",
      destination: input.destination || "To be confirmed",
      cargoType: input.cargoType || "General Cargo",
      details: sanitizedDetails,
      message: input.message,
      submittedAt,
      submittedEpoch,
      status: "New" as const,
      adminNotes: "",
      rejectionReason: "",
      isTestData: false,
      createdAt: now,
      updatedAt: now,
    };

    await db.collection("enquiries").insertOne(doc);

    await logDeferredNotification(db, {
      eventType: "enquiry_received",
      recipientEmail: doc.email,
      recipientName: doc.customerName,
      subject: `Enquiry Received (${doc.enquiryId}) | LSL Logistics Network`,
      resourceType: "enquiry",
      resourceId: doc.enquiryId,
      payload: {
        source: doc.source,
        serviceName: doc.serviceName,
        origin: doc.origin,
        destination: doc.destination,
      },
      isTestData: false,
    });

    res.status(201).json({
      ok: true,
      enquiry: {
        enquiryId: doc.enquiryId,
        source: doc.source,
        serviceName: doc.serviceName,
        status: doc.status,
        submittedAt: doc.submittedAt,
      },
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError || err instanceof DatabaseUnavailableError) {
      res.status(503).json({ error: err.message });
      return;
    }
    res.status(500).json({ error: "Unable to submit your enquiry right now. Please try again." });
  }
});

export default router;
