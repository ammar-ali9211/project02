import Event from "../models/Event.js";
import { festivalStartInstant, parsePakistanDateTime } from "./time.js";

export const getEventState = (event, clock) => {
  if (event.status === "draft") {
    return "Draft";
  }
  if (!clock) {
    return "Upcoming";
  }
  const now = new Date(clock).getTime();
  if (now < new Date(event.openingTime).getTime()) {
    return "Upcoming";
  }
  if (now < new Date(event.closingTime).getTime()) {
    return "Open";
  }
  return "Closed";
};

export const eventResponse = (event, clock) => ({
  id: event._id,
  code: event.code,
  title: event.title,
  description: event.description,
  format: event.format,
  capacity: event.capacity,
  fee: event.fee,
  openingTime: event.openingTime,
  closingTime: event.closingTime,
  status: event.status,
  state: getEventState(event, clock),
  organizer: event.organizer,
});

export const validateEventData = (body, festival) => {
  const code = (body.code || "").trim();
  const title = (body.title || "").trim();
  const description = (body.description || "").trim();
  const format = body.format;
  const capacity = Number(body.capacity);
  const fee = Number(body.fee);
  const openingTime = parsePakistanDateTime((body.openingTime || "").trim());
  const closingTime = parsePakistanDateTime((body.closingTime || "").trim());

  if (!/^[A-Z0-9]+$/.test(code)) {
    return { error: "Code must contain only uppercase letters and digits" };
  }
  if (!title) {
    return { error: "Title is required" };
  }
  if (!description) {
    return { error: "Description is required" };
  }
  if (format !== "Workshop" && format !== "Competition") {
    return { error: "Format must be Workshop or Competition" };
  }
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 20) {
    return { error: "Capacity must be a whole number between 1 and 20" };
  }
  if (!Number.isInteger(fee) || fee < 0 || fee > 7000) {
    return { error: "Entry fee must be a whole number between PKR 0 and PKR 7,000" };
  }
  if (!openingTime || !closingTime) {
    return { error: "Opening time and closing time are required" };
  }
  if (openingTime >= closingTime) {
    return { error: "Opening time must be before closing time" };
  }
  if (!festival.firstDate) {
    return { error: "Festival dates must be set before creating events" };
  }
  if (closingTime >= festivalStartInstant(festival.firstDate)) {
    return { error: "Closing time must be before the first festival date" };
  }

  return {
    data: { code, title, description, format, capacity, fee, openingTime, closingTime },
  };
};

// Assigned P37 rule: among one organizer's published competitions, at most
// two registration windows may be open at any one instant. Windows are
// [opening, closing), so a window opening exactly at another's closing time
// does not overlap it. Workshops are exempt.
export const breaksOverlapRule = async (organizerId, candidate, excludeEventId) => {
  if (candidate.format !== "Competition") {
    return false;
  }
  const others = await Event.find({
    organizer: organizerId,
    status: "published",
    format: "Competition",
    ...(excludeEventId ? { _id: { $ne: excludeEventId } } : {}),
  });

  const start = new Date(candidate.openingTime).getTime();
  const end = new Date(candidate.closingTime).getTime();

  const checkPoints = [start];
  for (const other of others) {
    const otherStart = new Date(other.openingTime).getTime();
    if (otherStart > start && otherStart < end) {
      checkPoints.push(otherStart);
    }
  }

  for (const point of checkPoints) {
    let openCount = 1;
    for (const other of others) {
      const otherStart = new Date(other.openingTime).getTime();
      const otherEnd = new Date(other.closingTime).getTime();
      if (otherStart <= point && point < otherEnd) {
        openCount += 1;
      }
    }
    if (openCount > 2) {
      return true;
    }
  }
  return false;
};
