import mongoose from "mongoose";
const scoreSchema = new mongoose.Schema({
  design: Number, execution: Number, impact: Number, at: Date,
}, { _id: false });
const evaluationSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  entry: { type: mongoose.Schema.Types.ObjectId, ref: "Entry", required: true },
  judge: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  draft: { type: scoreSchema, default: null },
  submitted: { type: scoreSchema, default: null },
  versions: [scoreSchema],
}, { timestamps: true });
evaluationSchema.index({ event: 1, entry: 1, judge: 1 }, { unique: true });
export default mongoose.model("Evaluation", evaluationSchema);
