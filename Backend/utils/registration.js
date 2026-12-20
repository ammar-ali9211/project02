import Entry from "../models/Entry.js";
import Event from "../models/Event.js";
import Invitation from "../models/Invitation.js";
import Notice from "../models/Notice.js";
import Session from "../models/Session.js";
import { ensureInvoice } from "./invoice.js";
import { getEventState } from "./eventRules.js";

// One lock for all registration changes, so simultaneous requests
// are handled one by one and can never create duplicate entries.
let lock = Promise.resolve();
export const withRegistrationLock = (work) => {
  const run = lock.then(work, work);
  lock = run.catch(() => {});
  return run;
};

export const notify = async (recipients, event, action, message, clock, teamName = "", entryId = null) => {
  const unique = [...new Set(recipients.map(String))];
  for (const recipient of unique) {
    await Notice.create({
      recipient,
      event: event ? event._id : null,
      eventCode: event ? event.code : "",
      action,
      message,
      teamName,
      entry: entryId,
      date: clock || new Date(),
    });
  }
};

export const confirmedCount = async (userId) =>
  Entry.countDocuments({ status: "confirmed", "members.user": userId });

export const blockingMembers = async (entry) => {
  const blocked = [];
  for (const member of entry.members) {
    if ((await confirmedCount(member.user)) >= 3) blocked.push(member);
  }
  return blocked;
};

export const sessionsOverlap = (a, b) =>
  a.day === b.day && a.startMinutes < b.endMinutes && b.startMinutes < a.endMinutes;

// A schedule conflict involving even one member prevents confirmation.
export const hasScheduleConflict = async (entry) => {
  const session = await Session.findOne({ event: entry.event });
  if (!session) return false;
  const memberIds = entry.members.map((m) => String(m.user));
  const confirmed = await Entry.find({ status: "confirmed", "members.user": { $in: memberIds } });
  for (const other of confirmed) {
    if (String(other._id) === String(entry._id)) continue;
    const otherSession = await Session.findOne({ event: other.event });
    if (otherSession && sessionsOverlap(session, otherSession)) return true;
  }
  return false;
};

export const isEligible = async (entry) =>
  (await blockingMembers(entry)).length === 0 && !(await hasScheduleConflict(entry));

const divisionRank = { A: 0, B: 1, C: 2 };
export const sortWaiting = (entries) =>
  [...entries].sort(
    (a, b) =>
      divisionRank[a.division] - divisionRank[b.division] ||
      a.submittedSeq - b.submittedSeq
  );

// Promote eligible waiting entries. Open events with vacancies are settled
// largest capacity first, ties by ascending event code. Existing
// confirmations are never displaced.
export const settleWaiting = async (festival) => {
  const clock = festival.clock;
  let promoted = true;
  while (promoted) {
    promoted = false;
    const events = await Event.find({ status: "published", cancelled: { $ne: true } });
    const openEvents = events
      .filter((event) => getEventState(event, clock) === "Open")
      .sort((a, b) => b.capacity - a.capacity || a.code.localeCompare(b.code));
    for (const event of openEvents) {
      const occupancy = await Entry.countDocuments({ event: event._id, status: "confirmed" });
      if (occupancy >= event.capacity) continue;
      const waiting = sortWaiting(
        await Entry.find({ event: event._id, status: "waiting" })
      );
      for (const entry of waiting) {
        if (await isEligible(entry)) {
          entry.status = "confirmed";
          entry.confirmedAt = clock;
          await entry.save();
          await ensureInvoice(entry, event);
          await notify(
            entry.members.map((m) => m.user),
            event,
            "promotion",
            `Your entry for ${event.code} has been promoted from the waiting list and is now confirmed.`,
            clock,
            entry.teamName,
            entry._id
          );
          promoted = true;
          break;
        }
      }
      if (promoted) break;
    }
  }
};

// At each closing time: pending invitations and waiting entries expire,
// waiting teams unlock (their entry is no longer active), confirmations stand.
export const expireClosedEvents = async (festival) => {
  const clock = festival.clock;
  if (!clock) return;
  const events = await Event.find({ status: "published", closingTime: { $lte: clock } });
  for (const event of events) {
    const invitations = await Invitation.find({ event: event._id, status: "pending" });
    for (const invitation of invitations) {
      invitation.status = "expired";
      invitation.outcomeAt = clock;
      await invitation.save();
    }
    const waiting = await Entry.find({ event: event._id, status: "waiting" });
    for (const entry of waiting) {
      entry.status = "expired";
      await entry.save();
      await notify(
        entry.members.map((m) => m.user),
        event,
        "waiting-expired",
        `Your waiting list entry for ${event.code} has expired because registration closed.`,
        clock,
        entry.teamName,
        entry._id
      );
    }
  }
};

export const entryResponse = (entry, event) => ({
  id: entry._id,
  eventCode: event ? event.code : "",
  eventTitle: event ? event.title : "",
  format: event ? event.format : "",
  team: entry.team,
  teamName: entry.teamName,
  captain: entry.captain,
  members: entry.members.map((m) => ({
    user: m.user,
    name: m.name,
    email: m.email,
    division: m.division,
  })),
  division: entry.division,
  status: entry.status,
  submittedAt: entry.submittedAt,
  confirmedAt: entry.confirmedAt,
  withdrawReason: entry.withdrawReason,
});
