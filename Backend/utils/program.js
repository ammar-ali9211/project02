import AuditLog from "../models/AuditLog.js";

export const seatsNeeded = (event) =>
  event.format === "Competition" ? event.capacity * 4 : event.capacity;

export const audit = async (event, action, actor, festivalTime, before, after) => {
  await AuditLog.create({
    event: event ? event._id : null,
    eventCode: event ? event.code : "",
    action,
    actor,
    festivalTime: festivalTime || null,
    before: before ?? null,
    after: after ?? null,
  });
};

export const roundHalfUp = (value) => Math.floor(value + 0.5);
