import Event from "../models/Event.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import { eventResponse, validateEventData } from "../utils/eventRules.js";

const createEventController = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    const { data, error } = validateEventData(req.body, festival);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const existing = await Event.findOne({ code: data.code });
    if (existing) {
      return res.status(400).json({ message: `Code ${data.code} is already used` });
    }

    const event = await Event.create({
      ...data,
      status: "draft",
      organizer: req.user.id,
    });

    res.status(201).json({
      message: "Event created as draft",
      event: eventResponse(event, festival.clock),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default createEventController;
