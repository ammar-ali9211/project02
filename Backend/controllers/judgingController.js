import Attendance from "../models/Attendance.js";
import Entry from "../models/Entry.js";
import Evaluation from "../models/Evaluation.js";
import Event from "../models/Event.js";
import Invoice from "../models/Invoice.js";
import JudgeAssignment from "../models/JudgeAssignment.js";
import Session from "../models/Session.js";
import User from "../models/User.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import { sessionResponse } from "./programController.js";
import { ensureInvoice } from "../utils/invoice.js";
import { audit } from "../utils/program.js";
import { notify, withRegistrationLock } from "../utils/registration.js";

const ownEvent = async (code, userId) => {
  const event = await Event.findOne({ code: (code || "").toUpperCase() });
  if (!event) return { error: { status: 404, message: "Event not found" } };
  if (String(event.organizer) !== userId)
    return { error: { status: 403, message: "You can only manage your own events" } };
  return { event };
};

export const eligibleEntries = async (event) => {
  const session = await Session.findOne({ event: event._id });
  if (!session || !session.attendanceFinal) return [];
  const confirmed = await Entry.find({ event: event._id, status: "confirmed" }).sort({ submittedSeq: 1 });
  const eligible = [];
  for (const entry of confirmed) {
    const attendance = await Attendance.findOne({ entry: entry._id });
    if (!attendance) continue;
    const present = attendance.decisions.filter((d) => d.present === true);
    const captainPresent = present.some((d) => String(d.user) === String(entry.captain));
    const required = Math.ceil(entry.members.length * 0.75);
    if (captainPresent && present.length >= required) eligible.push(entry);
  }
  return eligible;
};

export const exclusionReason = async (entry) => {
  const attendance = await Attendance.findOne({ entry: entry._id });
  if (!attendance) return "Attendance was not recorded";
  const present = attendance.decisions.filter((d) => d.present === true);
  const captainPresent = present.some((d) => String(d.user) === String(entry.captain));
  const required = Math.ceil(entry.members.length * 0.75);
  if (!captainPresent) return "The captain was absent";
  if (present.length < required)
    return `Only ${present.length} of ${entry.members.length} members were present; at least ${required} (75%) are required`;
  return "";
};

// ---- Judges (Step 8) ----
export const assignJudge = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const { event, error } = await ownEvent(req.body.code, req.user.id);
      if (error) return error;
      if (event.format !== "Competition")
        return { status: 400, message: "Only competitions have judges" };
      const session = await Session.findOne({ event: event._id });
      if (!session) return { status: 400, message: "Schedule the competition before assigning judges" };
      const submitted = await Evaluation.findOne({ event: event._id, submitted: { $ne: null } });
      if (submitted) return { status: 400, message: "Judge assignments are fixed after the first evaluation" };
      const judge = await User.findOne({ email: (req.body.judgeEmail || "").trim().toLowerCase(), role: "judge" });
      if (!judge) return { status: 404, message: "No judge account with that email" };
      const existing = await JudgeAssignment.find({ event: event._id });
      if (existing.some((a) => String(a.judge) === String(judge._id)))
        return { status: 400, message: "This judge is already assigned" };
      if (existing.length >= 3)
        return { status: 400, message: "A competition has exactly three judges" };
      await JudgeAssignment.create({ event: event._id, judge: judge._id });
      return { status: 201, message: "Judge assigned" };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getJudges = async (req, res) => {
  try {
    const { event, error } = await ownEvent(req.params.code, req.user.id);
    if (error) return res.status(error.status).json(error);
    const assignments = await JudgeAssignment.find({ event: event._id });
    const judges = [];
    for (const assignment of assignments) {
      const judge = await User.findById(assignment.judge);
      if (judge) judges.push({ id: judge._id, name: judge.name, email: judge.email });
    }
    res.json({ code: event.code, judges });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getMyJudging = async (req, res) => {
  try {
    const assignments = await JudgeAssignment.find({ judge: req.user.id });
    const competitions = [];
    for (const assignment of assignments) {
      const event = await Event.findById(assignment.event);
      if (!event || event.cancelled) continue;
      const session = await Session.findOne({ event: event._id });
      const eligible = await eligibleEntries(event);
      const mine = await Evaluation.find({ event: event._id, judge: req.user.id, submitted: { $ne: null } });
      competitions.push({
        code: event.code, title: event.title,
        session: await sessionResponse(session),
        eligibleTeams: eligible.length,
        submittedCount: mine.length,
        attendanceFinal: Boolean(session && session.attendanceFinal),
      });
    }
    res.json({ competitions });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ---- Attendance (Step 9) ----
export const openAttendance = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const { event, error } = await ownEvent(req.body.code, req.user.id);
      if (error) return error;
      const session = await Session.findOne({ event: event._id });
      if (!session) return { status: 400, message: "Only a scheduled event can open attendance" };
      if (event.cancelled) return { status: 400, message: "This event is cancelled" };
      if (festival.clock < event.closingTime)
        return { status: 400, message: "Attendance opens after registration closes" };
      if (session.attendanceOpen) return { status: 200, message: "Attendance is already open" };
      session.attendanceOpen = true;
      await session.save();
      const confirmed = await Entry.find({ event: event._id, status: "confirmed" });
      for (const entry of confirmed) {
        await Attendance.findOneAndUpdate(
          { entry: entry._id },
          { event: event._id, entry: entry._id, decisions: entry.members.map((m) => ({ user: m.user, name: m.name, present: null })) },
          { upsert: true }
        );
      }
      await audit(event, "attendance-opened", req.user.name || req.user.email, festival.clock, null, { entries: confirmed.length });
      return { status: 200, message: "Attendance opened" };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getAttendance = async (req, res) => {
  try {
    const { event, error } = await ownEvent(req.params.code, req.user.id);
    if (error) return res.status(error.status).json(error);
    const session = await Session.findOne({ event: event._id });
    const confirmed = await Entry.find({ event: event._id, status: "confirmed" }).sort({ submittedSeq: 1 });
    const entries = [];
    for (const entry of confirmed) {
      const invoice = await ensureInvoice(entry, event);
      const attendance = await Attendance.findOne({ entry: entry._id });
      entries.push({
        entryId: entry._id, teamName: entry.teamName || "", captain: entry.captain,
        settled: invoice.charge === 0 || invoice.verifiedAmount >= invoice.charge,
        decisions: attendance ? attendance.decisions : entry.members.map((m) => ({ user: m.user, name: m.name, present: null })),
        exclusionReason: session && session.attendanceFinal ? await exclusionReason(entry) : "",
      });
    }
    res.json({
      code: event.code, title: event.title, format: event.format,
      attendanceOpen: Boolean(session && session.attendanceOpen),
      attendanceFinal: Boolean(session && session.attendanceFinal),
      entries,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const decideAttendance = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const { event, error } = await ownEvent(req.params.code, req.user.id);
      if (error) return error;
      const session = await Session.findOne({ event: event._id });
      if (!session || !session.attendanceOpen)
        return { status: 400, message: "Attendance is not open" };
      if (session.attendanceFinal)
        return { status: 400, message: "Final attendance cannot be revised" };
      const entry = await Entry.findById(req.body.entryId);
      if (!entry || String(entry.event) !== String(event._id) || entry.status !== "confirmed")
        return { status: 404, message: "Confirmed entry not found" };
      const attendance = await Attendance.findOne({ entry: entry._id });
      if (!attendance) return { status: 404, message: "Attendance record not found" };
      const decision = attendance.decisions.find((d) => String(d.user) === req.body.userId);
      if (!decision) return { status: 404, message: "Member not found" };
      if (req.body.present === true) {
        const invoice = await ensureInvoice(entry, event);
        const settled = invoice.charge === 0 || invoice.verifiedAmount >= invoice.charge;
        if (!settled)
          return { status: 400, message: "Only members of fully settled entries may be marked present" };
      }
      decision.present = Boolean(req.body.present);
      await attendance.save();
      return { status: 200, message: "Attendance recorded" };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const finalizeAttendance = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const { event, error } = await ownEvent(req.params.code, req.user.id);
      if (error) return error;
      const session = await Session.findOne({ event: event._id });
      if (!session || !session.attendanceOpen)
        return { status: 400, message: "Attendance is not open" };
      if (session.attendanceFinal) return { status: 200, message: "Attendance is already final" };
      const records = await Attendance.find({ event: event._id });
      for (const record of records) {
        if (record.decisions.some((d) => d.present === null))
          return { status: 400, message: "Every confirmed member needs a present or absent decision" };
      }
      session.attendanceFinal = true;
      await session.save();
      await audit(event, "attendance-final", req.user.name || req.user.email, festival.clock, null, { records: records.length });
      return { status: 200, message: "Attendance is final" };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// ---- Scoring (Step 10) ----
export const getJudgeTeams = async (req, res) => {
  try {
    const event = await Event.findOne({ code: req.params.code.toUpperCase() });
    if (!event) return res.status(404).json({ message: "Event not found" });
    const assigned = await JudgeAssignment.findOne({ event: event._id, judge: req.user.id });
    if (!assigned) return res.status(403).json({ message: "You are not assigned to this competition" });
    const eligible = await eligibleEntries(event);
    const teams = [];
    for (const entry of eligible) {
      const evaluation = await Evaluation.findOne({ event: event._id, entry: entry._id, judge: req.user.id });
      teams.push({
        entryId: entry._id, teamName: entry.teamName || "",
        members: entry.members.map((m) => m.name),
        draft: evaluation ? evaluation.draft : null,
        submitted: evaluation ? evaluation.submitted : null,
      });
    }
    res.json({ code: event.code, title: event.title, teams });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const validScore = (value) => Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 100;

export const saveDraft = async (req, res) => {
  try {
    const event = await Event.findOne({ code: (req.body.code || "").toUpperCase() });
    if (!event) return res.status(404).json({ message: "Event not found" });
    const assigned = await JudgeAssignment.findOne({ event: event._id, judge: req.user.id });
    if (!assigned) return res.status(403).json({ message: "You are not assigned to this competition" });
    const festival = await getOrCreateFestival();
    const draft = { at: festival.clock };
    for (const key of ["design", "execution", "impact"]) {
      if (req.body[key] !== undefined && req.body[key] !== "") {
        if (!validScore(req.body[key]))
          return res.status(400).json({ message: "Scores must be whole numbers from 0 to 100" });
        draft[key] = Number(req.body[key]);
      }
    }
    await Evaluation.findOneAndUpdate(
      { event: event._id, entry: req.body.entryId, judge: req.user.id },
      { $set: { draft } },
      { upsert: true }
    );
    res.json({ message: "Draft saved" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const submitScores = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const event = await Event.findOne({ code: (req.body.code || "").toUpperCase() });
      if (!event) return { status: 404, message: "Event not found" };
      const assigned = await JudgeAssignment.findOne({ event: event._id, judge: req.user.id });
      if (!assigned) return { status: 403, message: "You are not assigned to this competition" };
      const session = await Session.findOne({ event: event._id });
      if (!session || !session.attendanceFinal)
        return { status: 400, message: "Scores can be submitted only after attendance is final" };
      const eligible = await eligibleEntries(event);
      if (!eligible.some((e) => String(e._id) === req.body.entryId))
        return { status: 400, message: "This team is not eligible" };
      for (const key of ["design", "execution", "impact"]) {
        if (req.body[key] === undefined || req.body[key] === "" || !validScore(req.body[key]))
          return { status: 400, message: "All three scores are required, whole numbers from 0 to 100" };
      }
      const published = await (await import("../models/ResultPublication.js")).default.findOne({ event: event._id });
      if (published) return { status: 400, message: "Results are published, scores are locked" };
      const scores = {
        design: Number(req.body.design), execution: Number(req.body.execution),
        impact: Number(req.body.impact), at: festival.clock,
      };
      let evaluation = await Evaluation.findOne({ event: event._id, entry: req.body.entryId, judge: req.user.id });
      if (!evaluation)
        evaluation = new Evaluation({ event: event._id, entry: req.body.entryId, judge: req.user.id });
      evaluation.submitted = scores;
      evaluation.versions.push(scores);
      await evaluation.save();
      return { status: 200, message: "Scores submitted", versions: evaluation.versions.length };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
