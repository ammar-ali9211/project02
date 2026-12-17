import Event from "../models/Event.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import { eventResponse } from "../utils/eventRules.js";

const unpublishEventController = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only unpublish your own events" });
    }
    if (event.status !== "published") {
      return res.status(400).json({ message: "Event is not published" });
    }
    if (festival.clock && new Date(festival.clock) >= new Date(event.openingTime)) {
      return res
        .status(400)
        .json({ message: "An event cannot be unpublished after it opens" });
    }

    event.status = "draft";
    await event.save();

    res.json({ message: "Event unpublished", event: eventResponse(event, festival.clock) });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default unpublishEventController;
