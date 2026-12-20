import AuditLog from "../models/AuditLog.js";
import Entry from "../models/Entry.js";
import Event from "../models/Event.js";
import Invitation from "../models/Invitation.js";
import Invoice from "../models/Invoice.js";
import JudgeAssignment from "../models/JudgeAssignment.js";
import Payment from "../models/Payment.js";
import RefundInstallment from "../models/RefundInstallment.js";
import Session from "../models/Session.js";
import Team from "../models/Team.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import { ensureInvoice, statementResponse } from "../utils/invoice.js";
import { audit } from "../utils/program.js";
import { notify, settleWaiting, withRegistrationLock } from "../utils/registration.js";

// Step 13: cancellation + refund installments
export const cancelEvent = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const event = await Event.findOne({ code: (req.body.code || "").toUpperCase() });
      if (!event) return { status: 404, message: "Event not found" };
      if (event.status !== "published")
        return { status: 400, message: "Only a published event can be cancelled" };
      if (event.cancelled) return { status: 200, message: "This event is already cancelled" };
      const session = await Session.findOne({ event: event._id });
      if (session && session.attendanceOpen)
        return { status: 400, message: "An event cannot be cancelled after attendance opens" };
      event.cancelled = true;
      event.cancelledAt = festival.clock;
      await event.save();
      const entries = await Entry.find({ event: event._id });
      const recipients = new Set();
      for (const entry of entries) {
        const wasActive = ["confirmed", "waiting"].includes(entry.status);
        if (wasActive) {
          entry.status = "withdrawn";
          entry.withdrawReason = "Event cancelled";
          await entry.save();
        }
        const invoice = await Invoice.findOne({ entry: entry._id });
        if (invoice) {
          const oldEntitlement = invoice.refundEntitlement;
          invoice.refundEntitlement = invoice.verifiedAmount;
          invoice.voided = true;
          await invoice.save();
          await Payment.updateMany(
            { invoice: invoice._id, status: "pending" },
            { status: "void", pendingAtCancellation: true }
          );
          if (wasActive || invoice.refundEntitlement !== oldEntitlement)
            entry.members.forEach((m) => recipients.add(String(m.user)));
        } else if (wasActive) {
          entry.members.forEach((m) => recipients.add(String(m.user)));
        }
      }
      const teams = await Team.find({ event: event._id });
      await Invitation.updateMany(
        { team: { $in: teams.map((t) => t._id) }, status: "pending" },
        { status: "expired", outcomeAt: festival.clock }
      );
      if (session) await Session.deleteOne({ _id: session._id });
      await JudgeAssignment.deleteMany({ event: event._id });
      await notify([...recipients], event, "event-cancelled",
        `${event.code} has been cancelled. Verified payments are fully refundable.`, festival.clock);
      await audit(event, "cancellation", req.user.name || req.user.email, festival.clock,
        { cancelled: false }, { cancelled: true, reason: (req.body.reason || "").trim() });
      await settleWaiting(festival);
      return { status: 200, message: "Event cancelled" };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const refundInstallment = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const entry = await Entry.findById(req.body.entryId);
      if (!entry) return { status: 404, message: "Entry not found" };
      const event = await Event.findById(entry.event);
      const invoice = await ensureInvoice(entry, event);
      const amount = Number(req.body.amount);
      if (!Number.isInteger(amount) || amount <= 0)
        return { status: 400, message: "Amount must be a positive whole number" };
      const transactionId = (req.body.transactionId || "").trim();
      if (!transactionId) return { status: 400, message: "Transaction ID is required" };
      const duplicate = await RefundInstallment.findOne({ transactionId });
      if (duplicate) return { status: 400, message: "This transaction ID has already been used" };
      const due = invoice.refundEntitlement - invoice.refundPaid;
      if (amount > due)
        return { status: 400, message: `Installment cannot exceed the unpaid entitlement of PKR ${due}` };
      await RefundInstallment.create({
        invoice: invoice._id, entry: entry._id, event: event._id, amount, transactionId,
      });
      invoice.refundPaid += amount;
      await invoice.save();
      await audit(event, "refund-installment", req.user.name || req.user.email, festival.clock,
        { refundPaid: invoice.refundPaid - amount },
        { refundPaid: invoice.refundPaid, amount, transactionId, entryId: String(entry._id) });
      return { status: 201, message: "Refund installment recorded", refundDue: due - amount };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// Step 14: reports + audit
export const getReport = async (req, res) => {
  try {
    let events = await Event.find();
    if (req.query.organizerId)
      events = events.filter((e) => String(e.organizer) === req.query.organizerId);
    if (req.query.eventCode)
      events = events.filter((e) => e.code === req.query.eventCode.toUpperCase());
    const eventIds = events.map((e) => e._id);
    const entries = await Entry.find({ event: { $in: eventIds } });
    const counts = {};
    for (const entry of entries) counts[entry.status] = (counts[entry.status] || 0) + 1;
    const invoices = await Invoice.find({ event: { $in: eventIds } });
    const verifiedReceipts = invoices.reduce((s, i) => s + i.verifiedAmount, 0);
    const refundsPaid = invoices.reduce((s, i) => s + i.refundPaid, 0);
    const refundsOutstanding = invoices.reduce(
      (s, i) => s + Math.max(0, i.refundEntitlement - i.refundPaid), 0);
    res.json({
      events: events.map((e) => e.code),
      entryCounts: counts,
      verifiedReceipts, refundsPaid, refundsOutstanding,
      netCashRetained: verifiedReceipts - refundsPaid,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const lookupStatement = async (req, res) => {
  try {
    let entry = null;
    if (req.query.entryId) entry = await Entry.findById(req.query.entryId);
    if (!entry && req.query.reference) {
      const payment = await Payment.findOne({
        referenceKey: req.query.reference.trim().toLowerCase(),
      });
      if (payment) entry = await Entry.findById(payment.entry);
    }
    if (!entry) return res.status(404).json({ message: "No entry found" });
    const event = await Event.findById(entry.event);
    const invoice = await ensureInvoice(entry, event);
    res.json({ statement: await statementResponse(invoice, entry, event) });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getAudit = async (req, res) => {
  try {
    const filter = {};
    if (req.query.eventCode) filter.eventCode = req.query.eventCode.toUpperCase();
    if (req.query.action) filter.action = req.query.action;
    const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json({
      logs: logs.map((log) => ({
        id: log._id, eventCode: log.eventCode, action: log.action,
        actor: log.actor, festivalTime: log.festivalTime,
        before: log.before, after: log.after,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
