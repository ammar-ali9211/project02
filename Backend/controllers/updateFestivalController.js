import Event from "../models/Event.js";
import {
  festivalResponse,
  getOrCreateFestival,
} from "./getFestivalController.js";
import { festivalStartInstant, parsePakistanDateTime } from "../utils/time.js";

const updateFestivalController = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    const title = (req.body.title || "").trim();
    const firstDate = (req.body.firstDate || "").trim();
    const clockValue = (req.body.clock || "").trim();

    if (!title) {
      return res.status(400).json({ message: "Festival title is required" });
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(firstDate)) {
      return res.status(400).json({ message: "First date is required" });
    }

    const currentFirstDate = festival.firstDate
      ? new Date(festival.firstDate).toISOString().slice(0, 10)
      : null;

    if (festival.datesLocked && currentFirstDate && firstDate !== currentFirstDate) {
      return res
        .status(400)
        .json({ message: "Festival dates are locked after the first publication" });
    }

    if (firstDate !== currentFirstDate) {
      const start = festivalStartInstant(firstDate);
      const invalidEvent = await Event.findOne({ closingTime: { $gte: start } });
      if (invalidEvent) {
        return res.status(400).json({
          message: `This date would invalidate event ${invalidEvent.code}, whose closing time must be before the first festival date`,
        });
      }
    }

    let clock = festival.clock;
    if (clockValue) {
      const parsedClock = parsePakistanDateTime(clockValue);
      if (!parsedClock) {
        return res.status(400).json({ message: "Festival clock must be a valid date and time" });
      }
      if (festival.clock && parsedClock <= new Date(festival.clock)) {
        return res
          .status(400)
          .json({ message: "Festival clock can only move forward" });
      }
      clock = parsedClock;
    }

    festival.title = title;
    festival.firstDate = new Date(`${firstDate}T00:00:00Z`);
    festival.clock = clock;
    await festival.save();

    res.json({ message: "Festival saved", festival: festivalResponse(festival) });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default updateFestivalController;
