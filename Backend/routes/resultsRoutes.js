import express from "express";
import { getAppeals, getResults, publishResults, ruleAppeal, submitAppeal } from "../controllers/resultsController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();
router.get("/admin/appeals", verifyToken, authorizeRole("admin"), getAppeals);
router.post("/admin/appeals/:id/rule", verifyToken, authorizeRole("admin"), ruleAppeal);
router.post("/publish", verifyToken, authorizeRole("organizer"), publishResults);
router.post("/appeal", verifyToken, authorizeRole("participant"), submitAppeal);
router.get("/:code", getResults);
export default router;
