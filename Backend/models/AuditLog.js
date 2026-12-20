import mongoose from "mongoose";
const auditLogSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", default: null },
  eventCode: { type: String, default: "" },
  action: { type: String, required: true },
  actor: { type: String, required: true },
  festivalTime: { type: Date, default: null },
  before: { type: mongoose.Schema.Types.Mixed, default: null },
  after: { type: mongoose.Schema.Types.Mixed, default: null },
}, { timestamps: true });
export default mongoose.model("AuditLog", auditLogSchema);
