import { Router } from "express";
import { submitPublicEnquiry } from "../../Controllers/publicEnquiriesController.ts";
import { createRateLimiter } from "../../Middlewares/security.ts";

const router = Router();

const publicEnquiryRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 25,
  message: "Too many enquiry submissions. Please wait a few minutes and try again.",
});

router.post("/", publicEnquiryRateLimiter, submitPublicEnquiry);

export default router;
