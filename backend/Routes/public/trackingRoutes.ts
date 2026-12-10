import { Router } from "express";
import { trackShipmentByAwb } from "../../Controllers/publicTrackingController.ts";
import { createRateLimiter } from "../../Middlewares/security.ts";

const router = Router();

const publicTrackingRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 60,
  message: "Too many tracking requests. Please wait a moment and try again.",
});

router.get("/:awb", publicTrackingRateLimiter, trackShipmentByAwb);

export default router;
