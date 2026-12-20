import Appeal from "../models/Appeal.js";
import Entry from "../models/Entry.js";
import Evaluation from "../models/Evaluation.js";
import Event from "../models/Event.js";
import ResultPublication from "../models/ResultPublication.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import { eligibleEntries } from "./judgingController.js";
import { audit, roundHalfUp } from "../utils/program.js";
import { notify, withRegistrationLock } from "../utils/registration.js";

export const computeRankings = async (event) => {
  const eligible = await eligibleEntries(event);
  const accepted = await Appeal.find({ event: event._id, status: "accepted" }).sort({ createdAt: 1 });
  const overrides = {};
  for (const appeal of accepted)
    overrides[`${appeal.entry}:${appeal.criterion}`] = appeal.certifiedScore;
  const rows = [];
  for (const entry of eligible) {
    const evaluations = await Evaluation.find({ event: event._id, entry: entry._id, submitted: { $ne: null } });
    const averages = {};
    for (const key of ["design", "execution", "impact"]) {
      const override = overrides[`${entry._id}:${key}`];
      averages[key] = override !== undefined
        ? override
        : evaluations.reduce((sum, e) => sum + e.submitted[key], 0) / evaluations.length;
    }
    const total = averages.design * 0.45 + averages.execution * 0.35 + averages.impact * 0.2;
    rows.push({
      entry: entry._id, teamName: entry.teamName || "",
      designAverage: averages.design, executionAverage: averages.execution,
      impactAverage: averages.impact, total,
      submittedSeq: entry.submittedSeq, evaluations: evaluations.length,
    });
  }
  rows.sort((a, b) => b.total - a.total || b.designAverage - a.designAverage || a.submittedSeq - b.submittedSeq);
  rows.forEach((row, index) => { row.rank = index + 1; });
  return rows;
};

const display = (value) => roundHalfUp(value * 100) / 100;

export const rankingResponse = (publication) => ({
  version: publication.version,
  publishedAt: publication.publishedAt,
  rankings: publication.rankings.map((r) => ({
    entryId: r.entry, teamName: r.teamName, rank: r.rank,
    designAverage: display(r.designAverage),
    executionAverage: display(r.executionAverage),
    impactAverage: display(r.impactAverage),
    total: display(r.total),
  })),
});

export const publishResults = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const event = await Event.findOne({ code: (req.body.code || "").toUpperCase() });
      if (!event) return { status: 404, message: "Event not found" };
      if (String(event.organizer) !== req.user.id)
        return { status: 403, message: "Only the event owner may publish results" };
      const existing = await ResultPublication.findOne({ event: event._id });
      if (existing) return { status: 400, message: "Results are already published" };
      const rows = await computeRankings(event);
      if (rows.length === 0)
        return { status: 400, message: "At least one team must qualify" };
      if (rows.some((r) => r.evaluations < 3))
        return { status: 400, message: "Every eligible team needs three submitted evaluations" };
      const publication = await ResultPublication.create({
        event: event._id, version: 1,
        rankings: rows.map(({ submittedSeq, evaluations, ...row }) => row),
        publishedAt: festival.clock,
      });
      event.firstPublishedAt = festival.clock;
      await event.save();
      const eligible = await eligibleEntries(event);
      await notify(eligible.flatMap((e) => e.members.map((m) => m.user)), event,
        "results-published", `Results for ${event.code} have been published.`, festival.clock);
      await audit(event, "results-published", req.user.name || req.user.email, festival.clock,
        null, { version: 1, teams: rows.length });
      return { status: 201, message: "Results published", publication: rankingResponse(publication) };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getResults = async (req, res) => {
  try {
    const event = await Event.findOne({ code: req.params.code.toUpperCase() });
    if (!event) return res.status(404).json({ message: "Event not found" });
    const publications = await ResultPublication.find({ event: event._id }).sort({ version: 1 });
    const version = req.query.version ? Number(req.query.version) : null;
    const selected = version
      ? publications.find((p) => p.version === version)
      : publications[publications.length - 1];
    res.json({
      code: event.code, title: event.title,
      versions: publications.map((p) => p.version),
      firstPublishedAt: event.firstPublishedAt,
      publication: selected ? rankingResponse(selected) : null,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const submitAppeal = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const event = await Event.findOne({ code: (req.body.code || "").toUpperCase() });
      if (!event) return { status: 404, message: "Event not found" };
      if (!event.firstPublishedAt)
        return { status: 400, message: "Results are not published yet" };
      const deadline = new Date(event.firstPublishedAt).getTime() + 12 * 60 * 60 * 1000;
      if (festival.clock.getTime() >= deadline)
        return { status: 400, message: "The appeal window has closed" };
      const entry = await Entry.findById(req.body.entryId);
      if (!entry || String(entry.event) !== String(event._id))
        return { status: 404, message: "Entry not found" };
      if (String(entry.captain) !== req.user.id)
        return { status: 403, message: "Only the recorded captain may appeal" };
      const latest = await ResultPublication.findOne({ event: event._id }).sort({ version: -1 });
      if (!latest || !latest.rankings.some((r) => String(r.entry) === String(entry._id)))
        return { status: 400, message: "Only a ranked team may appeal" };
      if (!["design", "execution", "impact"].includes(req.body.criterion))
        return { status: 400, message: "Choose one criterion" };
      const grounds = (req.body.grounds || "").trim();
      if (!grounds) return { status: 400, message: "Written grounds are required" };
      const existing = await Appeal.findOne({ event: event._id, entry: entry._id });
      if (existing) return { status: 400, message: "This team has already appealed in this competition" };
      const appeal = await Appeal.create({
        event: event._id, entry: entry._id, captain: req.user.id,
        criterion: req.body.criterion, grounds,
        rankingVersion: latest.version, submittedAt: festival.clock,
      });
      return { status: 201, message: "Appeal submitted", appealId: appeal._id };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getAppeals = async (req, res) => {
  try {
    const appeals = await Appeal.find({ status: "pending" }).sort({ createdAt: 1 });
    const items = [];
    for (const appeal of appeals) {
      const event = await Event.findById(appeal.event);
      const entry = await Entry.findById(appeal.entry);
      const latest = await ResultPublication.findOne({ event: appeal.event }).sort({ version: -1 });
      items.push({
        id: appeal._id, eventCode: event ? event.code : "",
        teamName: entry ? entry.teamName : "", entryId: appeal.entry,
        criterion: appeal.criterion, grounds: appeal.grounds,
        rankingVersion: appeal.rankingVersion,
        currentVersion: latest ? latest.version : null,
        submittedAt: appeal.submittedAt,
      });
    }
    res.json({ appeals: items });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const ruleAppeal = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const appeal = await Appeal.findById(req.params.id);
      if (!appeal) return { status: 404, message: "Appeal not found" };
      if (appeal.status !== "pending")
        return { status: 400, message: "This appeal has already been ruled on" };
      const event = await Event.findById(appeal.event);
      const latest = await ResultPublication.findOne({ event: event._id }).sort({ version: -1 });
      if (Number(req.body.rankingVersion) !== latest.version)
        return { status: 409, message: "This ranking has been superseded. Review the current version first" };
      const reason = (req.body.reason || "").trim();
      if (!reason) return { status: 400, message: "Reasons are required" };
      const before = rankingResponse(latest);
      if (req.body.accept) {
        const certified = Number(req.body.certifiedScore);
        if (!Number.isInteger(certified) || certified < 0 || certified > 100)
          return { status: 400, message: "Certified score must be a whole number from 0 to 100" };
        const currentRow = latest.rankings.find((r) => String(r.entry) === String(appeal.entry));
        const currentAverage = currentRow[`${appeal.criterion}Average`];
        if (certified === currentAverage)
          return { status: 400, message: "Certified score must differ from the disputed average" };
        appeal.status = "accepted";
        appeal.certifiedScore = certified;
      } else {
        appeal.status = "rejected";
      }
      appeal.rulingReason = reason;
      appeal.rankingVersion = latest.version;
      await appeal.save();
      let publication = latest;
      if (appeal.status === "accepted") {
        const rows = await computeRankings(event);
        publication = await ResultPublication.create({
          event: event._id, version: latest.version + 1,
          rankings: rows.map(({ submittedSeq, evaluations, ...row }) => row),
          publishedAt: festival.clock,
        });
      }
      const after = rankingResponse(publication);
      // Notify appellant and members whose rank or displayed score changed.
      const recipients = new Set([String(appeal.captain)]);
      for (const row of after.rankings) {
        const old = before.rankings.find((r) => String(r.entryId) === String(row.entryId));
        if (old && (old.rank !== row.rank || old.total !== row.total)) {
          const entry = await Entry.findById(row.entryId);
          if (entry) entry.members.forEach((m) => recipients.add(String(m.user)));
        }
      }
      await notify([...recipients], event, "appeal-ruled",
        appeal.status === "accepted"
          ? `An appeal for ${event.code} was accepted and a new ranking (version ${publication.version}) is published.`
          : `An appeal for ${event.code} was rejected. The ranking is unchanged.`,
        festival.clock);
      await audit(event, "appeal-ruling", req.user.name || req.user.email, festival.clock,
        { version: before.version }, { version: after.version, status: appeal.status, criterion: appeal.criterion, certifiedScore: appeal.certifiedScore, reason });
      return { status: 200, message: `Appeal ${appeal.status}`, publication: after };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
