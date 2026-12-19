import express from "express";
import {
  createTeam,
  enterEvent,
  getEventStatus,
  getMyInvitations,
  getMyNotices,
  getMyRegistration,
  getMyTeams,
  getOrganizerClaims,
  inviteToTeam,
  leaveTeam,
  markNoticeRead,
  respondInvitation,
  revokeInvitation,
  transferCaptain,
  withdrawEntry,
} from "../controllers/registrationController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();
const participant = [verifyToken, authorizeRole("participant")];

router.get("/events/:code/status", ...participant, getEventStatus);
router.get("/my", ...participant, getMyRegistration);
router.post("/teams", ...participant, createTeam);
router.get("/teams", ...participant, getMyTeams);
router.post("/teams/:id/invite", ...participant, inviteToTeam);
router.post("/teams/:id/leave", ...participant, leaveTeam);
router.post("/teams/:id/transfer", ...participant, transferCaptain);
router.get("/invitations", ...participant, getMyInvitations);
router.post("/invitations/:id/revoke", ...participant, revokeInvitation);
router.post("/invitations/:id/respond", ...participant, respondInvitation);
router.post("/enter", ...participant, enterEvent);
router.post("/entries/:id/withdraw", verifyToken, authorizeRole("participant", "organizer"), withdrawEntry);
router.get("/organizer/events/:code", verifyToken, authorizeRole("organizer"), getOrganizerClaims);
router.get("/notices", ...participant, getMyNotices);
router.post("/notices/:id/read", ...participant, markNoticeRead);

export default router;
