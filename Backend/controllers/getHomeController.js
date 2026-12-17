import Event from "../models/Event.js";
import {
  festivalResponse,
  getOrCreateFestival,
} from "./getFestivalController.js";
import { eventResponse } from "../utils/eventRules.js";

const getHomeController = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    const published = await Event.find({ status: "published" });
    const events = published.map((event) => eventResponse(event, festival.clock));

    const nextDeadlines = festival.clock
      ? events
          .filter((event) => new Date(event.closingTime) > new Date(festival.clock))
          .sort(
            (a, b) =>
              new Date(a.closingTime) - new Date(b.closingTime) ||
              (a.code < b.code ? 1 : a.code > b.code ? -1 : 0)
          )
          .slice(0, 3)
      : [];

    res.json({
      festival: festivalResponse(festival),
      totalPublishedEvents: events.length,
      nextDeadlines,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default getHomeController;
