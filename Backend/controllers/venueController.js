import Venue from "../models/Venue.js";
import Session from "../models/Session.js";
import Event from "../models/Event.js";
import { seatsNeeded } from "../utils/program.js";

const venueResponse = (venue) => ({
  id: venue._id,
  code: venue.code,
  name: venue.name,
  seats: venue.seats,
});

export const getVenues = async (req, res) => {
  try {
    const venues = await Venue.find().sort({ code: 1 });
    res.json({ venues: venues.map(venueResponse) });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const createVenue = async (req, res) => {
  try {
    const code = (req.body.code || "").trim().toUpperCase();
    const name = (req.body.name || "").trim();
    const seats = Number(req.body.seats);
    if (!code) return res.status(400).json({ message: "Venue code is required" });
    if (!name) return res.status(400).json({ message: "Venue name is required" });
    if (!Number.isInteger(seats) || seats < 1)
      return res.status(400).json({ message: "Seats must be a positive whole number" });
    const existing = await Venue.findOne({ code });
    if (existing) return res.status(400).json({ message: "A venue with this code already exists" });
    const venue = await Venue.create({ code, name, seats });
    res.status(201).json({ message: "Venue created", venue: venueResponse(venue) });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const updateVenue = async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id);
    if (!venue) return res.status(404).json({ message: "Venue not found" });
    const name = (req.body.name || "").trim();
    const seats = Number(req.body.seats);
    if (!name) return res.status(400).json({ message: "Venue name is required" });
    if (!Number.isInteger(seats) || seats < 1)
      return res.status(400).json({ message: "Seats must be a positive whole number" });
    // A capacity reduction must preserve every existing allocation.
    const sessions = await Session.find({ venue: venue._id });
    for (const session of sessions) {
      const event = await Event.findById(session.event);
      if (event && !event.cancelled && seatsNeeded(event) > seats) {
        return res.status(400).json({
          message: `Seats cannot be reduced below ${seatsNeeded(event)} because ${event.code} is allocated to this venue`,
        });
      }
    }
    venue.name = name;
    venue.seats = seats;
    await venue.save();
    res.json({ message: "Venue updated", venue: venueResponse(venue) });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
