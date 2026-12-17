import bcrypt from "bcrypt";
import User from "../models/User.js";
import { generateToken } from "../utils/tokens.js";

const registerController = async (req, res) => {
  try {
    const name = (req.body.name || "").trim();
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";
    const university = (req.body.university || "").trim();
    const division = req.body.division || "";

    if (!name || !email || !password || !university || !division) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (!["A", "B", "C"].includes(division)) {
      return res.status(400).json({ message: "Academic division must be A, B or C" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: "participant",
      university,
      division,
    });

    const token = generateToken(user._id, user.role, user.email);
    res.status(201).json({
      message: "Registered successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        university: user.university,
        division: user.division,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default registerController;
