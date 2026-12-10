import { Router } from "express";
import {
  createAdminUser,
  getAdminDashboard,
  listAdminUsers,
  updateAdminUser,
} from "../../Controllers/adminCoreController.ts";
import { requireAuth, requireRole } from "../../Middlewares/security.ts";

const router = Router();

router.use(requireAuth);

router.get("/dashboard", getAdminDashboard);
router.get("/users", requireRole("super_admin"), listAdminUsers);
router.post("/users", requireRole("super_admin"), createAdminUser);
router.patch("/users/:id", requireRole("super_admin"), updateAdminUser);

export default router;
