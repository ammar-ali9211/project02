import mongoose from "mongoose";
const refundInstallmentSchema = new mongoose.Schema({
  invoice: { type: mongoose.Schema.Types.ObjectId, ref: "Invoice", required: true },
  entry: { type: mongoose.Schema.Types.ObjectId, ref: "Entry", required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  amount: { type: Number, required: true },
  transactionId: { type: String, required: true, unique: true, trim: true },
}, { timestamps: true });
export default mongoose.model("RefundInstallment", refundInstallmentSchema);
