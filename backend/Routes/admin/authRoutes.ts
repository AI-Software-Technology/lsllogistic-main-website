import { Router } from "express";
import {
  getAuthStatus,
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
  setupInitialAdmin,
} from "../../Controllers/adminAuthController.ts";
import { createRateLimiter, requireAuth } from "../../Middlewares/security.ts";

const router = Router();

const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
  message: "Too many login attempts. Please wait 15 minutes and try again.",
});

router.get("/status", getAuthStatus);
router.post("/setup", loginRateLimiter, setupInitialAdmin);
router.post("/login", loginRateLimiter, loginAdmin);
router.get("/me", requireAuth, getCurrentAdmin);
router.post("/logout", requireAuth, logoutAdmin);

export default router;
