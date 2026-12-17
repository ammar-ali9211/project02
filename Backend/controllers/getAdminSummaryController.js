import User from "../models/User.js";
import Event from "../models/Event.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import { getEventState } from "../utils/eventRules.js";

const getAdminSummaryController = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    const users = await User.find();
    const events = await Event.find();

    const accountCounts = { participant: 0, organizer: 0, admin: 0, judge: 0 };
    for (const user of users) {
      accountCounts[user.role] += 1;
    }

    const eventCounts = { Draft: 0, Upcoming: 0, Open: 0, Closed: 0 };
    for (const event of events) {
      eventCounts[getEventState(event, festival.clock)] += 1;
    }

    res.json({ accountCounts, eventCounts, clock: festival.clock });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default getAdminSummaryController;
