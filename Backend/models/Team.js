import mongoose from "mongoose";
const teamSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  captain: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
}, { timestamps: true });
export default mongoose.model("Team", teamSchema);
