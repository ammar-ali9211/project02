import Event from "../models/Event.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import { eventResponse } from "../utils/eventRules.js";

const getEventDetailsController = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    const event = await Event.findOne({ code: req.params.code }).populate(
      "organizer",
      "name"
    );
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event.status === "draft") {
      const isOwner =
        req.user && req.user.id === event.organizer._id.toString();
      const isAdmin = req.user && req.user.role === "admin";
      if (!isOwner && !isAdmin) {
        return res
          .status(403)
          .json({ message: "This event is not published yet" });
      }
    }

    res.json({
      event: {
        ...eventResponse(event, festival.clock),
        organizer: event.organizer._id,
        organizerName: event.organizer.name,
      },
      clock: festival.clock,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default getEventDetailsController;
