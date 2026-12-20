import express from "express";
import { assignSession, getMySessions, getProgram, getSession } from "../controllers/programController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();
router.get("/", getProgram);
router.get("/my", verifyToken, authorizeRole("participant"), getMySessions);
router.get("/session/:code", verifyToken, authorizeRole("organizer", "admin"), getSession);
router.post("/assign", verifyToken, authorizeRole("organizer"), assignSession);
export default router;
