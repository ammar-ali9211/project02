import Event from "../models/Event.js";
import Festival from "../models/Festival.js";
import Session from "../models/Session.js";
import Venue from "../models/Venue.js";
import Entry from "../models/Entry.js";
import JudgeAssignment from "../models/JudgeAssignment.js";
import { audit, seatsNeeded } from "../utils/program.js";
import { notify, sessionsOverlap, settleWaiting, withRegistrationLock } from "../utils/registration.js";

export const toMinutes = (value) => {
  const match = /^([0-9]{2}):([0-9]{2})$/.exec(value || "");
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};
export const toTime = (minutes) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export const sessionResponse = async (session) => {
  if (!session) return null;
  const venue = await Venue.findById(session.venue);
  return {
    venueCode: venue ? venue.code : "",
    venueName: venue ? venue.name : "",
    day: session.day,
    date: session.date,
    start: toTime(session.startMinutes),
    end: toTime(session.endMinutes),
    version: session.version,
    attendanceOpen: session.attendanceOpen,
    attendanceFinal: session.attendanceFinal,
  };
};

const festivalDate = (festival, day) => {
  const first = new Date(festival.firstDate);
  const date = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), first.getUTCDate() + day - 1));
  return date.toISOString().slice(0, 10);
};

export const getSession = async (req, res) => {
  try {
    const event = await Event.findOne({ code: req.params.code.toUpperCase() });
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (req.user.role === "organizer" && String(event.organizer) !== req.user.id)
      return res.status(403).json({ message: "You can only view your own events" });
    const session = await Session.findOne({ event: event._id });
    res.json({
      code: event.code,
      title: event.title,
      format: event.format,
      capacity: event.capacity,
      seatsNeeded: seatsNeeded(event),
      scheduled: Boolean(session),
      session: await sessionResponse(session),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const assignSession = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await Festival.findOne();
      const event = await Event.findOne({ code: (req.body.code || "").toUpperCase() });
      if (!event) return { status: 404, message: "Event not found" };
      if (String(event.organizer) !== req.user.id)
        return { status: 403, message: "You can only schedule your own events" };
      if (event.status !== "published" || event.cancelled)
        return { status: 400, message: "Only a published event can be scheduled" };
      const venue = await Venue.findOne({ code: (req.body.venueCode || "").trim().toUpperCase() });
      if (!venue) return { status: 404, message: "Venue not found" };
      const day = Number(req.body.day);
      if (![1, 2, 3].includes(day)) return { status: 400, message: "Day must be 1, 2 or 3" };
      const startMinutes = toMinutes(req.body.start);
      const endMinutes = toMinutes(req.body.end);
      if (startMinutes === null || endMinutes === null)
        return { status: 400, message: "Start and end times are required" };
      if (startMinutes % 30 !== 0 || endMinutes % 30 !== 0)
        return { status: 400, message: "Sessions must begin and end on the hour or half hour" };
      if (startMinutes < 540 || endMinutes > 1080)
        return { status: 400, message: "Sessions must run between 09:00 and 18:00 Pakistan time" };
      if (endMinutes <= startMinutes)
        return { status: 400, message: "Session must have positive duration" };
      if (venue.seats < seatsNeeded(event))
        return { status: 400, message: `${event.code} needs ${seatsNeeded(event)} seats but ${venue.code} has ${venue.seats}` };

      const existing = await Session.findOne({ event: event._id });
      if (existing && existing.attendanceOpen)
        return { status: 400, message: "Attendance is open, so the session is fixed" };
      if (existing && Number(req.body.version) !== existing.version)
        return { status: 409, message: "This session has changed since you viewed it. Retrieve the current allocation and try again" };

      const candidate = { day, startMinutes, endMinutes };
      const conflicts = [];
      const otherSessions = await Session.find({ day, event: { $ne: event._id } });
      const confirmedHere = await Entry.find({ event: event._id, status: "confirmed" });
      const memberIds = new Set(confirmedHere.flatMap((e) => e.members.map((m) => String(m.user))));
      const judgesHere = await JudgeAssignment.find({ event: event._id });
      const judgeIds = new Set(judgesHere.map((j) => String(j.judge)));
      for (const other of otherSessions) {
        if (!sessionsOverlap(candidate, other)) continue;
        const otherEvent = await Event.findById(other.event);
        if (!otherEvent || otherEvent.cancelled) continue;
        if (String(other.venue) === String(venue._id))
          conflicts.push({ type: "venue", eventCode: otherEvent.code, detail: `Venue ${venue.code} is booked by ${otherEvent.code} at that time` });
        const otherConfirmed = await Entry.find({ event: otherEvent._id, status: "confirmed" });
        for (const entry of otherConfirmed) {
          if (entry.members.some((m) => memberIds.has(String(m.user))))
            conflicts.push({ type: "participant", eventCode: otherEvent.code, entryId: String(entry._id), detail: `A confirmed participant of ${event.code} is already confirmed in ${otherEvent.code} at that time` });
        }
        const otherJudges = await JudgeAssignment.find({ event: otherEvent._id });
        for (const assignment of otherJudges) {
          if (judgeIds.has(String(assignment.judge)))
            conflicts.push({ type: "judge", eventCode: otherEvent.code, judgeId: String(assignment.judge), detail: `An assigned judge is already booked for ${otherEvent.code} at that time` });
        }
      }
      if (conflicts.length > 0)
        return { status: 409, message: "This allocation conflicts with an existing commitment", conflicts };

      const before = existing ? await sessionResponse(existing) : null;
      let session;
      if (existing) {
        existing.venue = venue._id;
        existing.day = day;
        existing.date = festivalDate(festival, day);
        existing.startMinutes = startMinutes;
        existing.endMinutes = endMinutes;
        existing.version += 1;
        session = await existing.save();
      } else {
        session = await Session.create({
          event: event._id, venue: venue._id, day,
          date: festivalDate(festival, day), startMinutes, endMinutes,
        });
      }
      const after = await sessionResponse(session);
      await audit(event, existing ? "allocation-move" : "allocation", req.user.name || req.user.email, festival.clock, before, after);
      await notify(
        confirmedHere.flatMap((e) => e.members.map((m) => m.user)),
        event,
        existing ? "session-moved" : "session-scheduled",
        `${event.code} is scheduled on day ${day} (${after.date}) from ${after.start} to ${after.end} at ${venue.code}.`,
        festival.clock
      );
      await settleWaiting(festival);
      return { status: 200, message: existing ? "Session moved" : "Session scheduled", session: after };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /program?day=&venue=  (public)
export const getProgram = async (req, res) => {
  try {
    const festival = await Festival.findOne();
    const events = await Event.find({ status: "published" }).sort({ code: 1 });
    const items = [];
    for (const event of events) {
      const session = await Session.findOne({ event: event._id });
      const sessionData = await sessionResponse(session);
      if (req.query.day && (!sessionData || sessionData.day !== Number(req.query.day))) continue;
      if (req.query.venue && (!sessionData || sessionData.venueCode !== req.query.venue.toUpperCase())) continue;
      const occupancy = await Entry.countDocuments({ event: event._id, status: "confirmed" });
      items.push({
        code: event.code, title: event.title, format: event.format,
        fee: event.fee, capacity: event.capacity,
        remainingPlaces: Math.max(0, event.capacity - occupancy),
        scheduled: Boolean(sessionData),
        cancelled: Boolean(event.cancelled),
        session: sessionData,
      });
    }
    items.sort((a, b) => {
      if (a.scheduled !== b.scheduled) return a.scheduled ? -1 : 1;
      if (!a.scheduled) return a.code.localeCompare(b.code);
      return a.session.day - b.session.day ||
        a.session.start.localeCompare(b.session.start) ||
        a.code.localeCompare(b.code);
    });
    res.json({ program: items, festivalTime: festival ? festival.clock : null });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /program/my  (participant)
export const getMySessions = async (req, res) => {
  try {
    const entries = await Entry.find({
      "members.user": req.user.id,
      status: { $in: ["confirmed", "waiting"] },
    });
    const confirmedSessions = [];
    const unscheduled = [];
    const waiting = [];
    for (const entry of entries) {
      const event = await Event.findById(entry.event);
      if (!event) continue;
      const session = await Session.findOne({ event: event._id });
      const item = {
        entryId: entry._id, code: event.code, title: event.title,
        format: event.format, status: entry.status, teamName: entry.teamName || "",
        session: await sessionResponse(session),
      };
      if (entry.status === "waiting") waiting.push(item);
      else if (item.session) confirmedSessions.push(item);
      else unscheduled.push(item);
    }
    confirmedSessions.sort((a, b) =>
      a.session.day - b.session.day || a.session.start.localeCompare(b.session.start));
    res.json({ confirmedSessions, unscheduled, waiting });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
