import mongoose from "mongoose";
const appealSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  entry: { type: mongoose.Schema.Types.ObjectId, ref: "Entry", required: true },
  captain: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  criterion: { type: String, enum: ["design", "execution", "impact"], required: true },
  grounds: { type: String, required: true, trim: true },
  status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
  rulingReason: { type: String, default: "" },
  certifiedScore: { type: Number, default: null },
  rankingVersion: { type: Number, required: true },
  submittedAt: { type: Date, required: true },
}, { timestamps: true });
export default mongoose.model("Appeal", appealSchema);
