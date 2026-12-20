import express from "express";
import { cancelEvent, getAudit, getReport, lookupStatement, refundInstallment } from "../controllers/adminController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();
const admin = [verifyToken, authorizeRole("admin")];
router.post("/cancel-event", ...admin, cancelEvent);
router.post("/refund", ...admin, refundInstallment);
router.get("/report", ...admin, getReport);
router.get("/lookup", ...admin, lookupStatement);
router.get("/audit", ...admin, getAudit);
export default router;
