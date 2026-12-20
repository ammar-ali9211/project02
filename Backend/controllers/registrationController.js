import Entry from "../models/Entry.js";
import Event from "../models/Event.js";
import Invitation from "../models/Invitation.js";
import Notice from "../models/Notice.js";
import Team from "../models/Team.js";
import User from "../models/User.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import { getEventState } from "../utils/eventRules.js";
import { applyWithdrawalRefund, ensureInvoice } from "../utils/invoice.js";
import { audit } from "../utils/program.js";
import {
  blockingMembers,
  confirmedCount,
  entryResponse,
  expireClosedEvents,
  isEligible,
  notify,
  settleWaiting,
  sortWaiting,
  withRegistrationLock,
} from "../utils/registration.js";

const fail = (res, status, message) => res.status(status).json({ message });
const sameId = (a, b) => String(a) === String(b);

const teamResponse = async (team, event) => {
  const members = await User.find({ _id: { $in: team.members } }).select("name email division");
  const captain = await User.findById(team.captain).select("name email division");
  const invitations = await Invitation.find({ team: team._id, status: "pending" })
    .populate("recipient", "name email");
  const activeEntry = await Entry.findOne({
    team: team._id,
    status: { $in: ["confirmed", "waiting"] },
  });
  return {
    id: team._id,
    name: team.name,
    eventCode: event ? event.code : "",
    eventTitle: event ? event.title : "",
    captain: captain
      ? { id: captain._id, name: captain.name, email: captain.email, division: captain.division }
      : null,
    members: members.map((m) => ({ id: m._id, name: m.name, email: m.email, division: m.division })),
    outstandingInvitations: invitations.map((i) => ({
      id: i._id,
      recipientName: i.recipient ? i.recipient.name : "",
      recipientEmail: i.recipient ? i.recipient.email : "",
    })),
    registrationStatus: activeEntry ? activeEntry.status : "not entered",
    locked: Boolean(activeEntry),
  };
};

const expireOtherInvitations = async (userId, eventId, exceptTeamId, clock) => {
  const invitations = await Invitation.find({
    recipient: userId,
    event: eventId,
    status: "pending",
    team: { $ne: exceptTeamId },
  });
  for (const invitation of invitations) {
    invitation.status = "expired";
    invitation.outcomeAt = clock;
    await invitation.save();
  }
};

// GET /registration/events/:code/status  (participant)
export const getEventStatus = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    await expireClosedEvents(festival);
    const event = await Event.findOne({ code: req.params.code, status: "published" });
    if (!event) return fail(res, 404, "Event not found");
    const occupancy = await Entry.countDocuments({ event: event._id, status: "confirmed" });
    const queueSize = await Entry.countDocuments({ event: event._id, status: "waiting" });
    const myEntry = await Entry.findOne({
      event: event._id,
      "members.user": req.user.id,
      status: { $in: ["confirmed", "waiting"] },
    });
    const myTeam = await Team.findOne({ event: event._id, members: req.user.id });
    const used = await confirmedCount(req.user.id);
    res.json({
      code: event.code,
      format: event.format,
      state: getEventState(event, festival.clock),
      capacity: event.capacity,
      occupancy,
      vacancies: Math.max(event.capacity - occupancy, 0),
      queueSize,
      myStatus: myEntry ? myEntry.status : "not entered",
      myTeam: myTeam ? await teamResponse(myTeam, event) : null,
      confirmedEntries: used,
      remainingAllowance: Math.max(3 - used, 0),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /registration/my  (participant: entries, history, allowance)
export const getMyRegistration = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    await expireClosedEvents(festival);
    const entries = await Entry.find({ "members.user": req.user.id }).sort({ submittedSeq: 1 });
    const result = [];
    for (const entry of entries) {
      const event = await Event.findById(entry.event);
      result.push(entryResponse(entry, event));
    }
    const used = await confirmedCount(req.user.id);
    const unread = await Notice.countDocuments({ recipient: req.user.id, read: false });
    res.json({
      entries: result,
      confirmedEntries: used,
      remainingAllowance: Math.max(3 - used, 0),
      unreadNotices: unread,
      clock: festival.clock,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /registration/teams  { code, name }
export const createTeam = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const event = await Event.findOne({ code: (req.body.code || "").trim(), status: "published" });
      if (!event) return { status: 404, message: "Event not found" };
      if (event.format !== "Competition") return { status: 400, message: "Teams are only for competitions" };
      if (getEventState(event, festival.clock) !== "Open")
        return { status: 400, message: "Registration is not open for this competition" };
      const name = (req.body.name || "").trim();
      if (!name) return { status: 400, message: "Team name is required" };
      const existing = await Team.findOne({ event: event._id, members: req.user.id });
      if (existing) return { status: 400, message: "You already belong to a team in this competition" };
      const team = await Team.create({
        name,
        event: event._id,
        captain: req.user.id,
        members: [req.user.id],
      });
      await expireOtherInvitations(req.user.id, event._id, team._id, festival.clock);
      return { status: 201, team: await teamResponse(team, event) };
    });
    if (result.message) return fail(res, result.status, result.message);
    res.status(201).json({ message: "Team created", team: result.team });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /registration/teams  (participant)
export const getMyTeams = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    await expireClosedEvents(festival);
    const teams = await Team.find({ members: req.user.id });
    const result = [];
    for (const team of teams) {
      const event = await Event.findById(team.event);
      result.push(await teamResponse(team, event));
    }
    res.json({ teams: result, clock: festival.clock });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /registration/teams/:id/invite  { email }
export const inviteToTeam = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const team = await Team.findById(req.params.id);
      if (!team) return { status: 404, message: "Team not found" };
      if (!sameId(team.captain, req.user.id))
        return { status: 403, message: "Only the captain may invite participants" };
      const event = await Event.findById(team.event);
      if (getEventState(event, festival.clock) !== "Open")
        return { status: 400, message: "Registration is not open for this competition" };
      const locked = await Entry.findOne({ team: team._id, status: { $in: ["confirmed", "waiting"] } });
      if (locked) return { status: 400, message: "This team is locked because it has an active entry" };
      if (team.members.length >= 4) return { status: 400, message: "A team can have at most 4 members" };
      const email = (req.body.email || "").trim().toLowerCase();
      const recipient = await User.findOne({ email });
      if (!recipient || recipient.role !== "participant")
        return { status: 404, message: "No registered participant found with this email" };
      if (team.members.some((m) => sameId(m, recipient._id)))
        return { status: 400, message: "This participant is already in the team" };
      const otherTeam = await Team.findOne({ event: event._id, members: recipient._id });
      if (otherTeam)
        return { status: 400, message: "This participant already belongs to a team in this competition" };
      const duplicate = await Invitation.findOne({ team: team._id, recipient: recipient._id, status: "pending" });
      if (duplicate) return { status: 400, message: "This participant already has an outstanding invitation from this team" };
      const invitation = await Invitation.create({
        event: event._id,
        team: team._id,
        sender: req.user.id,
        recipient: recipient._id,
      });
      await notify([recipient._id], event, "invitation",
        `You have been invited to join team ${team.name} for ${event.code}.`,
        festival.clock, team.name);
      return { status: 201, invitationId: invitation._id };
    });
    if (result.message) return fail(res, result.status, result.message);
    res.status(201).json({ message: "Invitation sent" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /registration/invitations/:id/revoke  (captain)
export const revokeInvitation = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const invitation = await Invitation.findById(req.params.id);
      if (!invitation) return { status: 404, message: "Invitation not found" };
      const team = await Team.findById(invitation.team);
      if (!team || !sameId(team.captain, req.user.id))
        return { status: 403, message: "Only the captain may revoke an invitation" };
      if (invitation.status !== "pending")
        return { status: 400, message: "This invitation is no longer outstanding" };
      const event = await Event.findById(invitation.event);
      invitation.status = "revoked";
      invitation.outcomeAt = festival.clock;
      await invitation.save();
      await notify([invitation.recipient], event, "invitation-revoked",
        `Your invitation to join team ${team.name} for ${event.code} has been revoked.`,
        festival.clock, team.name);
      return { status: 200 };
    });
    if (result.message) return fail(res, result.status, result.message);
    res.json({ message: "Invitation revoked" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /registration/invitations/:id/respond  { accept: true/false }
export const respondInvitation = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const invitation = await Invitation.findById(req.params.id);
      if (!invitation) return { status: 404, message: "Invitation not found" };
      if (!sameId(invitation.recipient, req.user.id))
        return { status: 403, message: "Only the recipient may accept or decline this invitation" };
      if (invitation.status !== "pending")
        return { status: 400, message: "This invitation is no longer outstanding" };
      const team = await Team.findById(invitation.team);
      const event = await Event.findById(invitation.event);
      if (getEventState(event, festival.clock) !== "Open")
        return { status: 400, message: "Registration is not open for this competition" };
      if (req.body.accept) {
        const locked = await Entry.findOne({ team: team._id, status: { $in: ["confirmed", "waiting"] } });
        if (locked) return { status: 400, message: "This team is locked because it has an active entry" };
        if (team.members.length >= 4) return { status: 400, message: "A team can have at most 4 members" };
        const otherTeam = await Team.findOne({ event: event._id, members: req.user.id });
        if (otherTeam) return { status: 400, message: "You already belong to a team in this competition" };
        team.members.push(req.user.id);
        await team.save();
        invitation.status = "accepted";
        invitation.outcomeAt = festival.clock;
        await invitation.save();
        await expireOtherInvitations(req.user.id, event._id, team._id, festival.clock);
        const me = await User.findById(req.user.id).select("name");
        await notify([team.captain], event, "invitation-accepted",
          `${me.name} accepted your invitation to join team ${team.name} for ${event.code}.`,
          festival.clock, team.name);
        return { status: 200, message: "Invitation accepted" };
      }
      invitation.status = "declined";
      invitation.outcomeAt = festival.clock;
      await invitation.save();
      const me = await User.findById(req.user.id).select("name");
      await notify([team.captain], event, "invitation-declined",
        `${me.name} declined your invitation to join team ${team.name} for ${event.code}.`,
        festival.clock, team.name);
      return { status: 200, message: "Invitation declined" };
    });
    if (result.status !== 200) return fail(res, result.status, result.message);
    res.json({ message: result.message });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /registration/invitations  (received and sent)
export const getMyInvitations = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    await expireClosedEvents(festival);
    const format = async (invitations) => {
      const result = [];
      for (const invitation of invitations) {
        const event = await Event.findById(invitation.event);
        const team = await Team.findById(invitation.team);
        const sender = await User.findById(invitation.sender).select("name email");
        const recipient = await User.findById(invitation.recipient).select("name email");
        result.push({
          id: invitation._id,
          eventCode: event ? event.code : "",
          teamName: team ? team.name : "",
          senderName: sender ? sender.name : "",
          senderEmail: sender ? sender.email : "",
          recipientName: recipient ? recipient.name : "",
          recipientEmail: recipient ? recipient.email : "",
          status: invitation.status,
          time: invitation.createdAt,
          outcomeAt: invitation.outcomeAt,
        });
      }
      return result;
    };
    const received = await Invitation.find({ recipient: req.user.id }).sort({ createdAt: -1 });
    const sent = await Invitation.find({ sender: req.user.id }).sort({ createdAt: -1 });
    res.json({ received: await format(received), sent: await format(sent), clock: festival.clock });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /registration/teams/:id/leave
export const leaveTeam = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const team = await Team.findById(req.params.id);
      if (!team) return { status: 404, message: "Team not found" };
      if (!team.members.some((m) => sameId(m, req.user.id)))
        return { status: 403, message: "You are not a member of this team" };
      const event = await Event.findById(team.event);
      if (getEventState(event, festival.clock) !== "Open")
        return { status: 400, message: "Membership changes are only permitted during open registration" };
      const locked = await Entry.findOne({ team: team._id, status: { $in: ["confirmed", "waiting"] } });
      if (locked) return { status: 400, message: "This team is locked because it has an active entry" };
      if (sameId(team.captain, req.user.id) && team.members.length > 1)
        return { status: 400, message: "Transfer leadership to another accepted member before leaving" };
      team.members = team.members.filter((m) => !sameId(m, req.user.id));
      if (team.members.length === 0) {
        const invitations = await Invitation.find({ team: team._id, status: "pending" });
        for (const invitation of invitations) {
          invitation.status = "expired";
          invitation.outcomeAt = festival.clock;
          await invitation.save();
        }
        await team.deleteOne();
      } else {
        await team.save();
      }
      return { status: 200 };
    });
    if (result.message) return fail(res, result.status, result.message);
    res.json({ message: "You have left the team" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /registration/teams/:id/transfer  { memberId }
export const transferCaptain = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const team = await Team.findById(req.params.id);
      if (!team) return { status: 404, message: "Team not found" };
      if (!sameId(team.captain, req.user.id))
        return { status: 403, message: "Only the captain may transfer leadership" };
      const event = await Event.findById(team.event);
      if (getEventState(event, festival.clock) !== "Open")
        return { status: 400, message: "Membership changes are only permitted during open registration" };
      const locked = await Entry.findOne({ team: team._id, status: { $in: ["confirmed", "waiting"] } });
      if (locked) return { status: 400, message: "This team is locked because it has an active entry" };
      if (!team.members.some((m) => sameId(m, req.body.memberId)) || sameId(req.body.memberId, req.user.id))
        return { status: 400, message: "Choose another accepted member as the new captain" };
      team.captain = req.body.memberId;
      await team.save();
      return { status: 200 };
    });
    if (result.message) return fail(res, result.status, result.message);
    res.json({ message: "Leadership transferred" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /registration/enter  { code, teamId? }
export const enterEvent = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      await expireClosedEvents(festival);
      const event = await Event.findOne({ code: (req.body.code || "").trim(), status: "published" });
      if (!event) return { status: 404, message: "Event not found" };
      if (getEventState(event, festival.clock) !== "Open")
        return { status: 400, message: "This event only accepts entries while registration is open" };

      let team = null;
      let memberIds = [req.user.id];
      if (event.format === "Competition") {
        team = await Team.findById(req.body.teamId || "");
        if (!team || !sameId(team.event, event._id))
          return { status: 400, message: "Choose your team for this competition" };
        if (!sameId(team.captain, req.user.id))
          return { status: 403, message: "Only the captain may enter the team" };
        if (team.members.length < 2 || team.members.length > 4)
          return { status: 400, message: "A team entry must submit 2 to 4 accepted members together" };
        memberIds = team.members.map(String);
      }

      const duplicate = await Entry.findOne({
        event: event._id,
        "members.user": { $in: memberIds },
        status: { $in: ["confirmed", "waiting"] },
      });
      if (duplicate)
        return { status: 400, message: "A member of this entry already has an active entry for this event" };

      const members = [];
      for (const id of memberIds) {
        const user = await User.findById(id).select("name email division role");
        if (!user || user.role !== "participant")
          return { status: 400, message: "Every member must be a registered participant" };
        if (!["A", "B", "C"].includes(user.division))
          return { status: 400, message: "Every member must have a division" };
        members.push({ user: user._id, name: user.name, email: user.email, division: user.division });
      }
      const captainMember = members.find((m) => sameId(m.user, req.user.id));

      // Eligible waiting entries come before new applicants.
      await settleWaiting(festival);
      const occupancy = await Entry.countDocuments({ event: event._id, status: "confirmed" });
      const vacancy = occupancy < event.capacity;

      const draft = { members, event: event._id };
      if (vacancy && !(await isEligible(draft))) {
        const blocked = await blockingMembers(draft);
        return {
          status: 400,
          message: blocked.length
            ? `Entry declined because ${blocked.map((m) => m.name).join(", ")} has reached the limit of 3 confirmed entries`
            : "Entry declined because a member has a schedule conflict with a confirmed session",
        };
      }

      const seq = (await Entry.countDocuments()) + 1;
      const entry = await Entry.create({
        event: event._id,
        team: team ? team._id : null,
        teamName: team ? team.name : "",
        captain: req.user.id,
        members,
        division: captainMember.division,
        status: vacancy ? "confirmed" : "waiting",
        submittedAt: festival.clock,
        submittedSeq: seq,
        confirmedAt: vacancy ? festival.clock : null,
      });
      if (vacancy) await ensureInvoice(entry, event);

      if (team) {
        const invitations = await Invitation.find({ team: team._id, status: "pending" });
        for (const invitation of invitations) {
          invitation.status = "expired";
          invitation.outcomeAt = festival.clock;
          await invitation.save();
        }
      }

      await notify(
        members.map((m) => m.user),
        event,
        vacancy ? "confirmed" : "waiting",
        vacancy
          ? `Your entry for ${event.code} is confirmed.`
          : `Your entry for ${event.code} is on the waiting list.`,
        festival.clock,
        entry.teamName,
        entry._id
      );
      return { status: 201, entry: entryResponse(entry, event) };
    });
    if (result.message && result.status !== 201) return fail(res, result.status, result.message);
    res.status(201).json({ message: "Entry submitted", entry: result.entry });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /registration/entries/:id/withdraw  { reason? }
export const withdrawEntry = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const entry = await Entry.findById(req.params.id);
      if (!entry) return { status: 404, message: "Entry not found" };
      if (!["confirmed", "waiting"].includes(entry.status))
        return { status: 200, already: true };
      const event = await Event.findById(entry.event);
      if (getEventState(event, festival.clock) === "Closed")
        return { status: 400, message: "Entries cannot be withdrawn after registration closes" };
      const isOwner = req.user.role === "organizer" && sameId(event.organizer, req.user.id);
      const isCaptain = req.user.role === "participant" && sameId(entry.captain, req.user.id);
      if (!isOwner && !isCaptain)
        return { status: 403, message: "Only the entrant, the recorded captain or the event owner may withdraw this entry" };
      const reason = (req.body.reason || "").trim();
      if (isOwner && !reason) return { status: 400, message: "The event owner must give a reason" };
      const wasConfirmed = entry.status === "confirmed";
      entry.status = "withdrawn";
      entry.withdrawReason = reason;
      await entry.save();
      if (wasConfirmed) {
        const invoice = await applyWithdrawalRefund(entry, event, isOwner);
        await audit(event, "withdrawal-refund", req.user.name || req.user.email, festival.clock,
          { verifiedAmount: invoice.verifiedAmount },
          { refundEntitlement: invoice.refundEntitlement, byOrganizer: isOwner, entryId: String(entry._id) });
      }
      await notify(
        entry.members.map((m) => m.user),
        event,
        "withdrawn",
        `Your entry for ${event.code} has been withdrawn.${reason ? ` Reason: ${reason}` : ""}`,
        festival.clock,
        entry.teamName,
        entry._id
      );
      await settleWaiting(festival);
      return { status: 200 };
    });
    if (result.message) return fail(res, result.status, result.message);
    res.json({ message: result.already ? "This entry was already withdrawn" : "Entry withdrawn" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /registration/organizer/events/:code  (own events only)
export const getOrganizerClaims = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    await expireClosedEvents(festival);
    const event = await Event.findOne({ code: req.params.code });
    if (!event) return fail(res, 404, "Event not found");
    if (!sameId(event.organizer, req.user.id))
      return fail(res, 403, "Organizers may inspect only their own events");
    const confirmed = await Entry.find({ event: event._id, status: "confirmed" }).sort({ submittedSeq: 1 });
    const waiting = sortWaiting(await Entry.find({ event: event._id, status: "waiting" }));
    const claims = [];
    for (const entry of [...confirmed, ...waiting]) {
      const blocked = entry.status === "waiting" ? await blockingMembers(entry) : [];
      claims.push({
        ...entryResponse(entry, event),
        blockingMembers: blocked.map((m) => ({ name: m.name, email: m.email })),
      });
    }
    res.json({
      code: event.code,
      title: event.title,
      format: event.format,
      state: getEventState(event, festival.clock),
      capacity: event.capacity,
      occupancy: confirmed.length,
      vacancies: Math.max(event.capacity - confirmed.length, 0),
      queueSize: waiting.length,
      claims,
      clock: festival.clock,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /registration/notices
export const getMyNotices = async (req, res) => {
  try {
    const festival = await getOrCreateFestival();
    await expireClosedEvents(festival);
    const notices = await Notice.find({ recipient: req.user.id }).sort({ createdAt: -1 });
    const unread = notices.filter((n) => !n.read).length;
    res.json({
      notices: notices.map((n) => ({
        id: n._id,
        eventCode: n.eventCode,
        action: n.action,
        message: n.message,
        teamName: n.teamName,
        entry: n.entry,
        date: n.date,
        read: n.read,
      })),
      unread,
      clock: festival.clock,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /registration/notices/:id/read
export const markNoticeRead = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) return fail(res, 404, "Notice not found");
    if (!sameId(notice.recipient, req.user.id))
      return fail(res, 403, "You may only mark your own notices as read");
    notice.read = true;
    await notice.save();
    res.json({ message: "Notice marked as read" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
