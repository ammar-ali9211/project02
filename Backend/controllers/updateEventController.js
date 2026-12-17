import Event from "../models/Event.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import {
  breaksOverlapRule,
  eventResponse,
  validateEventData,
} from "../utils/eventRules.js";

const updateEventController = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }
    if (event.organizer.toString() !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own events" });
    }
    if (req.body.code && req.body.code.trim() !== event.code) {
      return res.status(400).json({ message: "Event code cannot be changed" });
    }

    const { data, error } = validateEventData(
      { ...req.body, code: event.code },
      festival
    );
    if (error) {
      return res.status(400).json({ message: error });
    }

    const hasOpened =
      event.status === "published" &&
      festival.clock &&
      new Date(festival.clock) >= new Date(event.openingTime);

    if (hasOpened) {
      const changedRestricted =
        data.format !== event.format ||
        data.capacity !== event.capacity ||
        data.fee !== event.fee ||
        data.openingTime.getTime() !== new Date(event.openingTime).getTime() ||
        data.closingTime.getTime() !== new Date(event.closingTime).getTime();
      if (changedRestricted) {
        return res.status(400).json({
          message:
            "After a published event opens, only title and description can be changed",
        });
      }
    }

    if (event.status === "published") {
      const breaks = await breaksOverlapRule(req.user.id, data, event._id);
      if (breaks) {
        return res.status(400).json({
          message:
            "This change would open more than two of your competition registration windows at the same time",
        });
      }
    }

    event.title = data.title;
    event.description = data.description;
    event.format = data.format;
    event.capacity = data.capacity;
    event.fee = data.fee;
    event.openingTime = data.openingTime;
    event.closingTime = data.closingTime;
    await event.save();

    res.json({ message: "Event saved", event: eventResponse(event, festival.clock) });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default updateEventController;
