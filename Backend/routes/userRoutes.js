import express from "express";
import createUserController from "../controllers/createUserController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();

router.post("/", verifyToken, authorizeRole("admin"), createUserController);

export default router;
