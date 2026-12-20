import mongoose from "mongoose";
const decisionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: String,
  present: { type: Boolean, default: null },
}, { _id: false });
const attendanceSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  entry: { type: mongoose.Schema.Types.ObjectId, ref: "Entry", required: true, unique: true },
  decisions: [decisionSchema],
}, { timestamps: true });
export default mongoose.model("Attendance", attendanceSchema);
