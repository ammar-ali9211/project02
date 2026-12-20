import express from "express";
import {
  getMyStatements, getPendingPayments, getStatement,
  rejectPayment, submitPayment, verifyPayment,
} from "../controllers/paymentController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();
router.get("/my", verifyToken, authorizeRole("participant"), getMyStatements);
router.get("/pending", verifyToken, authorizeRole("admin"), getPendingPayments);
router.get("/entry/:entryId", verifyToken, authorizeRole("participant", "admin"), getStatement);
router.post("/", verifyToken, authorizeRole("participant"), submitPayment);
router.post("/:id/verify", verifyToken, authorizeRole("admin"), verifyPayment);
router.post("/:id/reject", verifyToken, authorizeRole("admin"), rejectPayment);
export default router;
