import mongoose from "mongoose";
const rankingSchema = new mongoose.Schema({
  entry: { type: mongoose.Schema.Types.ObjectId, ref: "Entry" },
  teamName: String,
  designAverage: Number, executionAverage: Number, impactAverage: Number,
  total: Number, rank: Number,
}, { _id: false });
const resultPublicationSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
  version: { type: Number, required: true },
  rankings: [rankingSchema],
  publishedAt: { type: Date, required: true },
}, { timestamps: true });
resultPublicationSchema.index({ event: 1, version: 1 }, { unique: true });
export default mongoose.model("ResultPublication", resultPublicationSchema);
