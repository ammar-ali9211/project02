import express from "express";
import { assignSession, getSession } from "../controllers/programController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();
router.get("/session/:code", verifyToken, authorizeRole("organizer", "admin"), getSession);
router.post("/assign", verifyToken, authorizeRole("organizer"), assignSession);
export default router;
