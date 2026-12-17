import express from "express";
import getFestivalController from "../controllers/getFestivalController.js";
import updateFestivalController from "../controllers/updateFestivalController.js";
import advanceClockController from "../controllers/advanceClockController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.get("/", getFestivalController);
router.put("/", verifyToken, authorizeRole("admin"), updateFestivalController);
router.post(
  "/advance-clock",
  verifyToken,
  authorizeRole("admin"),
  advanceClockController
);

export default router;
