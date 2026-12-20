import mongoose from "mongoose";
const invoiceSchema = new mongoose.Schema({
  entry: { type: mongoose.Schema.Types.ObjectId, ref: "Entry", required: true, unique: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  fee: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  charge: { type: Number, required: true },
  verifiedAmount: { type: Number, default: 0 },
  refundEntitlement: { type: Number, default: 0 },
  refundPaid: { type: Number, default: 0 },
  payer: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  voided: { type: Boolean, default: false },
}, { timestamps: true });
export default mongoose.model("Invoice", invoiceSchema);
