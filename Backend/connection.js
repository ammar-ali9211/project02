import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "./models/User.js";
import authRoutes from "./routes/authRoutes.js";
import festivalRoutes from "./routes/festivalRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import venueRoutes from "./routes/venueRoutes.js";
import programRoutes from "./routes/programRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import judgingRoutes from "./routes/judgingRoutes.js";
import resultsRoutes from "./routes/resultsRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/festival", festivalRoutes);
app.use("/events", eventRoutes);
app.use("/users", userRoutes);
app.use("/registration", registrationRoutes);
app.use("/venues", venueRoutes);
app.use("/program", programRoutes);
app.use("/payments", paymentRoutes);
app.use("/judging", judgingRoutes);
app.use("/results", resultsRoutes);
app.use("/admin", adminRoutes);

app.get("/", (req, res) => {
  res.json({ message: "University Technology Festival API is running" });
});

const createAdmin = async () => {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email || !password) {
    console.log("ADMIN_EMAIL or ADMIN_PASSWORD is not set, admin account is not ready");
    return;
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  const existing = await User.findOne({ email });
  if (existing) {
    existing.name = "Administrator";
    existing.password = hashedPassword;
    existing.role = "admin";
    await existing.save();
  } else {
    await User.create({
      name: "Administrator",
      email,
      password: hashedPassword,
      role: "admin",
    });
  }
  console.log(`Admin account ready: ${email}`);
};

const connectDatabase = async () => {
  if (!process.env.MONGODB_URI) {
    console.log("MONGODB_URI is not set, database is not connected");
    return;
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Database connected");
  await createAdmin();
};

const PORT = process.env.PORT || 3000;

connectDatabase()
  .catch((error) => {
    console.log("Database connection failed:", error.message);
  })
  .finally(() => {
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  });
