import mongoose from "mongoose";
const judgeAssignmentSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  judge: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });
judgeAssignmentSchema.index({ event: 1, judge: 1 }, { unique: true });
export default mongoose.model("JudgeAssignment", judgeAssignmentSchema);
