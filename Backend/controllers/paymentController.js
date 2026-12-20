import Entry from "../models/Entry.js";
import Event from "../models/Event.js";
import Invoice from "../models/Invoice.js";
import Payment from "../models/Payment.js";
import { getOrCreateFestival } from "./getFestivalController.js";
import { ensureInvoice, statementResponse } from "../utils/invoice.js";
import { audit } from "../utils/program.js";
import { notify, withRegistrationLock } from "../utils/registration.js";

// Backfill invoices for entries confirmed before the program was released.
export const backfillInvoices = async () => {
  const confirmed = await Entry.find({ status: "confirmed" });
  for (const entry of confirmed) {
    const event = await Event.findById(entry.event);
    if (event) await ensureInvoice(entry, event);
  }
};

export const getMyStatements = async (req, res) => {
  try {
    await backfillInvoices();
    const entries = await Entry.find({ "members.user": req.user.id }).sort({ submittedSeq: 1 });
    const statements = [];
    for (const entry of entries) {
      const invoice = await Invoice.findOne({ entry: entry._id });
      if (!invoice) continue;
      const event = await Event.findById(entry.event);
      statements.push(await statementResponse(invoice, entry, event));
    }
    res.json({ statements });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getStatement = async (req, res) => {
  try {
    await backfillInvoices();
    const entry = await Entry.findById(req.params.entryId);
    if (!entry) return res.status(404).json({ message: "Entry not found" });
    const isMember = entry.members.some((m) => String(m.user) === req.user.id);
    if (req.user.role !== "admin" && !isMember)
      return res.status(403).json({ message: "You cannot view this statement" });
    const invoice = await Invoice.findOne({ entry: entry._id });
    if (!invoice) return res.status(404).json({ message: "No invoice for this entry" });
    const event = await Event.findById(entry.event);
    res.json({ statement: await statementResponse(invoice, entry, event) });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const submitPayment = async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const entry = await Entry.findById(req.body.entryId);
      if (!entry) return { status: 404, message: "Entry not found" };
      if (String(entry.captain) !== req.user.id)
        return { status: 403, message: "Only the workshop entrant or recorded captain may submit payment" };
      const event = await Event.findById(entry.event);
      const invoice = await ensureInvoice(entry, event);
      if (invoice.voided) return { status: 400, message: "This invoice is void" };
      const balance = invoice.charge - invoice.verifiedAmount;
      if (balance <= 0) return { status: 400, message: "This invoice is already settled" };
      const reference = (req.body.reference || "").trim();
      if (!reference) return { status: 400, message: "Payment reference is required" };
      const pending = await Payment.findOne({ invoice: invoice._id, status: "pending" });
      if (pending) return { status: 400, message: "A payment is already pending for this entry" };
      const duplicate = await Payment.findOne({ referenceKey: reference.toLowerCase() });
      if (duplicate) return { status: 400, message: "This payment reference has already been used" };
      const payment = await Payment.create({
        invoice: invoice._id, entry: entry._id, event: event._id,
        reference, referenceKey: reference.toLowerCase(),
        amount: balance, submittedBy: req.user.id,
      });
      invoice.payer = req.user.id;
      await invoice.save();
      await audit(event, "payment-submitted", req.user.name || req.user.email, festival.clock,
        null, { reference, amount: balance, entryId: String(entry._id) });
      return { status: 201, message: "Payment submitted for verification", paymentId: payment._id, amount: balance };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const getPendingPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ status: "pending" }).sort({ createdAt: 1 });
    const items = [];
    for (const payment of payments) {
      const event = await Event.findById(payment.event);
      items.push({
        id: payment._id, reference: payment.reference, amount: payment.amount,
        entryId: payment.entry, eventCode: event ? event.code : "",
        pendingAtCancellation: payment.pendingAtCancellation,
      });
    }
    res.json({ payments: items });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const decidePayment = (decision) => async (req, res) => {
  try {
    const result = await withRegistrationLock(async () => {
      const festival = await getOrCreateFestival();
      const payment = await Payment.findById(req.params.id);
      if (!payment) return { status: 404, message: "Payment not found" };
      if (payment.status !== "pending")
        return { status: 400, message: "This payment has already been decided" };
      const reason = (req.body.reason || "").trim();
      if (decision === "rejected" && !reason)
        return { status: 400, message: "A reason is required to reject a payment" };
      const invoice = await Invoice.findById(payment.invoice);
      const entry = await Entry.findById(payment.entry);
      const event = await Event.findById(payment.event);
      const before = { status: payment.status, verifiedAmount: invoice.verifiedAmount };
      payment.status = decision;
      payment.reason = reason;
      payment.decidedAt = festival.clock;
      await payment.save();
      if (decision === "verified") {
        invoice.verifiedAmount += payment.amount;
        await invoice.save();
      }
      await audit(event, `payment-${decision}`, req.user.name || req.user.email, festival.clock,
        before, { status: decision, verifiedAmount: invoice.verifiedAmount, reference: payment.reference, reason });
      await notify([payment.submittedBy], event, `payment-${decision}`,
        decision === "verified"
          ? `Your payment ${payment.reference} for ${event.code} has been verified.`
          : `Your payment ${payment.reference} for ${event.code} was rejected: ${reason}`,
        festival.clock, entry ? entry.teamName : "", payment.entry);
      return { status: 200, message: `Payment ${decision}` };
    });
    res.status(result.status).json(result);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export const verifyPayment = decidePayment("verified");
export const rejectPayment = decidePayment("rejected");
