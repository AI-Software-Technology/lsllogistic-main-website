import { Router } from "express";
import {
  getAdminEnquiry,
  listAdminEnquiries,
  updateAdminEnquiryNotes,
  updateAdminEnquiryStatus,
} from "../../Controllers/adminEnquiriesController.ts";
import { requireAuth, requireRole } from "../../Middlewares/security.ts";

const router = Router();

router.use(requireAuth);

router.get("/", listAdminEnquiries);
router.get("/:enquiryId", getAdminEnquiry);
router.patch(
  "/:enquiryId/status",
  requireRole("super_admin", "operations_manager"),
  updateAdminEnquiryStatus
);
router.patch(
  "/:enquiryId/notes",
  requireRole("super_admin", "operations_manager"),
  updateAdminEnquiryNotes
);

export default router;
