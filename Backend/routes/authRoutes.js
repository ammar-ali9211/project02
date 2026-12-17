import express from "express";
import registerController from "../controllers/registerController.js";
import loginController from "../controllers/loginController.js";
import getMeController from "../controllers/getMeController.js";
import updateProfileController from "../controllers/updateProfileController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.post("/register", registerController);
router.post("/login", loginController);
router.get("/me", verifyToken, getMeController);
router.put(
  "/profile",
  verifyToken,
  authorizeRole("participant"),
  updateProfileController
);

export default router;
