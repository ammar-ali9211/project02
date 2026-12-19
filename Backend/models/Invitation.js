import mongoose from "mongoose";
const invitationSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["pending","accepted","declined","revoked","expired"], default: "pending" },
  outcomeAt: { type: Date, default: null },
}, { timestamps: true });
export default mongoose.model("Invitation", invitationSchema);
