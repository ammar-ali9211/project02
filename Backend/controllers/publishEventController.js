import Event from "../models/Event.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import { breaksOverlapRule, eventResponse } from "../utils/eventRules.js";

const publishEventController = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only publish your own events" });
    }
    if (event.status === "published") {
      return res.status(400).json({ message: "Event is already published" });
    }
    if (!festival.clock) {
      return res.status(400).json({ message: "Festival clock must be set before publishing" });
    }
    if (new Date(festival.clock) >= new Date(event.openingTime)) {
      return res
        .status(400)
        .json({ message: "An event can only be published before its opening time" });
    }

    const breaks = await breaksOverlapRule(req.user.id, event, event._id);
    if (breaks) {
      return res.status(400).json({
        message:
          "Publishing would open more than two of your competition registration windows at the same time",
      });
    }

    event.status = "published";
    await event.save();

    if (!festival.datesLocked) {
      festival.datesLocked = true;
      await festival.save();
    }

    res.json({ message: "Event published", event: eventResponse(event, festival.clock) });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default publishEventController;
