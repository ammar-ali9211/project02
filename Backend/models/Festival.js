import mongoose from "mongoose";

const festivalSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      trim: true,
      default: "University Technology Festival",
    },
    profileId: { type: String, default: "P37" },
    firstDate: { type: Date, default: null },
    clock: { type: Date, default: null },
    datesLocked: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Festival = mongoose.model("Festival", festivalSchema);

export default Festival;
