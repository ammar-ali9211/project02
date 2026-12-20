import mongoose from "mongoose";
const venueSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, trim: true, uppercase: true },
  name: { type: String, required: true, trim: true },
  seats: { type: Number, required: true, min: 1, validate: { validator: Number.isInteger, message: "Seats must be a whole number" } },
}, { timestamps: true });
export default mongoose.model("Venue", venueSchema);
