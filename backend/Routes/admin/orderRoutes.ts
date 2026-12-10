import { Router } from "express";
import {
  checkAwbAvailability,
  createAdminOrder,
  generateAwb,
  getAdminOrder,
  listAdminOrders,
  updateAdminOrder,
} from "../../Controllers/adminOrdersController.ts";
import { requireAuth, requireRole } from "../../Middlewares/security.ts";

const router = Router();

router.use(requireAuth);

router.post("/awb/generate", requireRole("super_admin", "operations_manager"), generateAwb);
router.get("/awb/check", checkAwbAvailability);
router.get("/orders", listAdminOrders);
router.get("/orders/:orderId", getAdminOrder);
router.post("/orders", requireRole("super_admin", "operations_manager"), createAdminOrder);
router.patch("/orders/:orderId", requireRole("super_admin", "operations_manager"), updateAdminOrder);

export default router;
