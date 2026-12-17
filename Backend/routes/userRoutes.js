import express from "express";
import createUserController from "../controllers/createUserController.js";
import getUsersController from "../controllers/getUsersController.js";
import getAdminSummaryController from "../controllers/getAdminSummaryController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.post("/", verifyToken, authorizeRole("admin"), createUserController);
router.get("/", verifyToken, authorizeRole("admin"), getUsersController);
router.get(
  "/summary",
  verifyToken,
  authorizeRole("admin"),
  getAdminSummaryController
);

export default router;
