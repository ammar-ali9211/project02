import mongoose from "mongoose";
const noticeSchema = new mongoose.Schema({
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", default: null },
  eventCode: { type: String, default: "" },
  action: { type: String, required: true },
  message: { type: String, required: true },
  teamName: { type: String, default: "" },
  entry: { type: mongoose.Schema.Types.ObjectId, ref: "Entry", default: null },
  date: { type: Date, required: true },
  read: { type: Boolean, default: false },
}, { timestamps: true });
export default mongoose.model("Notice", noticeSchema);
