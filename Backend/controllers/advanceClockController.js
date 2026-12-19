import {
  festivalResponse,
  getOrCreateFestival,
} from "./getFestivalController.js";
import { parsePakistanDateTime } from "../utils/time.js";
import { expireClosedEvents } from "../utils/registration.js";

const advanceClockController = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    const parsedClock = parsePakistanDateTime((req.body.clock || "").trim());

    if (!parsedClock) {
      return res.status(400).json({ message: "Select a valid date and time" });
    }
    if (festival.clock && parsedClock <= new Date(festival.clock)) {
      return res
        .status(400)
        .json({ message: "Festival clock can only move forward" });
    }

    festival.clock = parsedClock;
    await festival.save();
    await expireClosedEvents(festival);

    res.json({ message: "Clock advanced", festival: festivalResponse(festival) });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default advanceClockController;
