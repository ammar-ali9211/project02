import express from "express";
import createEventController from "../controllers/createEventController.js";
import getMyEventsController from "../controllers/getMyEventsController.js";
import updateEventController from "../controllers/updateEventController.js";
import publishEventController from "../controllers/publishEventController.js";
import unpublishEventController from "../controllers/unpublishEventController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.post("/", verifyToken, authorizeRole("organizer"), createEventController);
router.get("/my", verifyToken, authorizeRole("organizer"), getMyEventsController);
router.put("/:id", verifyToken, authorizeRole("organizer"), updateEventController);
router.post("/:id/publish", verifyToken, authorizeRole("organizer"), publishEventController);
router.post("/:id/unpublish", verifyToken, authorizeRole("organizer"), unpublishEventController);

export default router;
