import express from "express";
import {
  assignJudge, decideAttendance, finalizeAttendance, getAttendance,
  getJudgeTeams, getJudges, getMyJudging, openAttendance, saveDraft, submitScores,
} from "../controllers/judgingController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();
const organizer = [verifyToken, authorizeRole("organizer")];
const judge = [verifyToken, authorizeRole("judge")];
router.post("/assign", ...organizer, assignJudge);
router.get("/judges/:code", ...organizer, getJudges);
router.get("/my", ...judge, getMyJudging);
router.get("/teams/:code", ...judge, getJudgeTeams);
router.post("/draft", ...judge, saveDraft);
router.post("/submit", ...judge, submitScores);
router.post("/attendance/open", ...organizer, openAttendance);
router.get("/attendance/:code", ...organizer, getAttendance);
router.post("/attendance/:code/decide", ...organizer, decideAttendance);
router.post("/attendance/:code/finalize", ...organizer, finalizeAttendance);
export default router;
