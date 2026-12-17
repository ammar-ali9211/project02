import Event from "../models/Event.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import { eventResponse } from "../utils/eventRules.js";

const getMyEventsController = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    const search = (req.query.search || "").trim().toLowerCase();
    const events = await Event.find({ organizer: req.user.id }).sort({ createdAt: -1 });

    const all = events.map((event) => eventResponse(event, festival.clock));
    const counts = { Draft: 0, Upcoming: 0, Open: 0, Closed: 0 };
    for (const event of all) {
      counts[event.state] += 1;
    }

    const filtered = search
      ? all.filter(
          (event) =>
            event.title.toLowerCase().includes(search) ||
            event.code.toLowerCase().includes(search)
        )
      : all;

    res.json({ events: filtered, counts, clock: festival.clock });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default getMyEventsController;
