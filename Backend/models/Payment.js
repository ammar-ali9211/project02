import mongoose from "mongoose";
const paymentSchema = new mongoose.Schema({
  invoice: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice", required: true },
  entry: { type: mongoose.Schema.Types.ObjectId, ref: "Entry", required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  reference: { type: String, required: true, trim: true },
  referenceKey: { type: String, required: true, unique: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ["pending", "verified", "rejected", "void"], default: "pending" },
  reason: { type: String, default: "" },
  submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  decidedAt: { type: Date, default: null },
  pendingAtCancellation: { type: Boolean, default: false },
}, { timestamps: true });
export default mongoose.model("Payment", paymentSchema);
