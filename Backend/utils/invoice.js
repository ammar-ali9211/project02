import Invoice from "../models/Invoice.js";
import Payment from "../models/Payment.js";
import RefundInstallment from "../models/RefundInstallment.js";
import { roundHalfUp } from "./program.js";

export const computeCharge = (event, confirmedAt) => {
  const midpoint = (new Date(event.openingTime).getTime() + new Date(event.closingTime).getTime()) / 2;
  const early = confirmedAt && new Date(confirmedAt).getTime() < midpoint;
  const charge = early ? roundHalfUp(event.fee * 0.9) : event.fee;
  return { fee: event.fee, discount: event.fee - charge, charge };
};

export const ensureInvoice = async (entry, event) => {
  let invoice = await Invoice.findOne({ entry: entry._id });
  if (!invoice) {
    const amounts = computeCharge(event, entry.confirmedAt);
    invoice = await Invoice.create({ entry: entry._id, event: event._id, ...amounts });
  }
  return invoice;
};

export const statementResponse = async (invoice, entry, event) => {
  const payments = await Payment.find({ invoice: invoice._id }).sort({ createdAt: 1 });
  const installments = await RefundInstallment.find({ invoice: invoice._id }).sort({ createdAt: 1 });
  const balance = invoice.voided ? 0 : Math.max(0, invoice.charge - invoice.verifiedAmount);
  return {
    invoiceId: invoice._id,
    entryId: entry._id,
    eventCode: event.code,
    eventTitle: event.title,
    teamName: entry.teamName || "",
    entryStatus: entry.status,
    fee: invoice.fee,
    discount: invoice.discount,
    charge: invoice.charge,
    verifiedAmount: invoice.verifiedAmount,
    balance,
    settled: invoice.charge === 0 || invoice.verifiedAmount >= invoice.charge,
    voided: invoice.voided,
    refundEntitlement: invoice.refundEntitlement,
    refundPaid: invoice.refundPaid,
    refundDue: Math.max(0, invoice.refundEntitlement - invoice.refundPaid),
    payments: payments.map((p) => ({
      id: p._id, reference: p.reference, amount: p.amount,
      status: p.status, reason: p.reason, pendingAtCancellation: p.pendingAtCancellation,
    })),
    installments: installments.map((i) => ({
      id: i._id, amount: i.amount, transactionId: i.transactionId,
    })),
  };
};

export const applyWithdrawalRefund = async (entry, event, byOrganizer) => {
  const invoice = await ensureInvoice(entry, event);
  invoice.refundEntitlement = byOrganizer
    ? invoice.verifiedAmount
    : roundHalfUp(invoice.verifiedAmount * 0.7);
  invoice.voided = true;
  await invoice.save();
  await Payment.updateMany(
    { invoice: invoice._id, status: "pending" },
    { status: "void" }
  );
  return invoice;
};
