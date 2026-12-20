import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^[A-Z0-9]+$/, "Code can contain only uppercase letters and digits"],
    },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    format: {
      type: String,
      required: true,
      enum: ["Workshop", "Competition"],
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      max: 20,
      validate: {
        validator: Number.isInteger,
        message: "Capacity must be a whole number",
      },
    },
    fee: {
      type: Number,
      required: true,
      min: 0,
      max: 7000,
      validate: {
        validator: Number.isInteger,
        message: "Fee must be a whole number",
      },
    },
    openingTime: { type: Date, required: true },
    closingTime: { type: Date, required: true },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
    },
    cancelled: { type: Boolean, default: false },
    cancelledAt: { type: Date, default: null },
    firstPublishedAt: { type: Date, default: null },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

const Event = mongoose.model("Event", eventSchema);

export default Event;
