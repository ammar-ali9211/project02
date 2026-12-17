import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "./models/User.js";
import authRoutes from "./routes/authRoutes.js";
import festivalRoutes from "./routes/festivalRoutes.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/festival", festivalRoutes);

app.get("/", (req, res) => {
  res.json({ message: "University Technology Festival API is running" });
});

const createAdmin = async () => {
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  if (!email || !password) {
    return;
  }
  const existing = await User.findOne({ email });
  if (existing) {
    return;
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({
    name: "Administrator",
    email,
    password: hashedPassword,
    role: "admin",
  });
  console.log("Admin account created");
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
