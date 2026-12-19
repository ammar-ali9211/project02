import mongoose from "mongoose";
const memberSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: String, email: String, division: String,
}, { _id: false });
const entrySchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", default: null },
  teamName: { type: String, default: "" },
  captain: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  members: [memberSchema],
  division: { type: String, enum: ["A","B","C"], required: true },
  status: { type: String, enum: ["confirmed","waiting","withdrawn","expired"], required: true },
  submittedAt: { type: Date, required: true },
  submittedSeq: { type: Number, required: true },
  confirmedAt: { type: Date, default: null },
  withdrawReason: { type: String, default: "" },
}, { timestamps: true });
export default mongoose.model("Entry", entrySchema);
