import mongoose from "mongoose";
const sessionSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, unique: true },
  venue: { type: mongoose.Schema.Types.ObjectId, ref: "Venue", required: true },
  day: { type: Number, required: true, enum: [1, 2, 3] },
  date: { type: String, required: true },
  startMinutes: { type: Number, required: true },
  endMinutes: { type: Number, required: true },
  version: { type: Number, default: 1 },
  attendanceOpen: { type: Boolean, default: false },
  attendanceFinal: { type: Boolean, default: false },
}, { timestamps: true });
export default mongoose.model("Session", sessionSchema);
