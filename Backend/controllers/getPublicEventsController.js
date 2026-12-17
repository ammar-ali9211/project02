import Event from "../models/Event.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import { eventResponse } from "../utils/eventRules.js";

const stateRank = { Open: 0, Upcoming: 1, Closed: 2 };

const byCodeDescending = (a, b) => (a.code < b.code ? 1 : a.code > b.code ? -1 : 0);

const getPublicEventsController = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    const search = (req.query.search || "").trim().toLowerCase();
    const format = req.query.format || "All";
    const state = req.query.state || "All";
    const sort = req.query.sort || "default";
    const page = Math.max(1, Number(req.query.page) || 1);
    const perPage = 6;

    const events = await Event.find({ status: "published" });
    let result = events.map((event) => eventResponse(event, festival.clock));

    if (search) {
      result = result.filter((event) => event.title.toLowerCase().includes(search));
    }
    if (format !== "All") {
      result = result.filter((event) => event.format === format);
    }
    if (state !== "All") {
      result = result.filter((event) => event.state === state);
    }

    if (sort === "fee-asc") {
      result.sort((a, b) => a.fee - b.fee || byCodeDescending(a, b));
    } else if (sort === "fee-desc") {
      result.sort((a, b) => b.fee - a.fee || byCodeDescending(a, b));
    } else if (sort === "closing-asc") {
      result.sort(
        (a, b) =>
          new Date(a.closingTime) - new Date(b.closingTime) || byCodeDescending(a, b)
      );
    } else if (sort === "closing-desc") {
      result.sort(
        (a, b) =>
          new Date(b.closingTime) - new Date(a.closingTime) || byCodeDescending(a, b)
      );
    } else {
      result.sort(
        (a, b) =>
          stateRank[a.state] - stateRank[b.state] ||
          new Date(a.closingTime) - new Date(b.closingTime) ||
          byCodeDescending(a, b)
      );
    }

    const total = result.length;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const pageEvents = result.slice((page - 1) * perPage, page * perPage);

    res.json({ events: pageEvents, total, page, totalPages, clock: festival.clock });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default getPublicEventsController;
