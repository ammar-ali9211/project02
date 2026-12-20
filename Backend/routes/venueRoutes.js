import express from "express";
import { createVenue, getVenues, updateVenue } from "../controllers/venueController.js";
import { authorizeRole, verifyToken } from "../middleware/auth.js";

const router = express.Router();
router.get("/", getVenues);
router.post("/", verifyToken, authorizeRole("admin"), createVenue);
router.put("/:id", verifyToken, authorizeRole("admin"), updateVenue);
export default router;
