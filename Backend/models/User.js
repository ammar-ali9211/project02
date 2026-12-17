import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["participant", "organizer", "admin", "judge"],
      default: "participant",
    },
    university: { type: String, trim: true, default: "" },
    division: { type: String, enum: ["A", "B", "C", ""], default: "" },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
