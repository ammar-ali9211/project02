import bcrypt from "bcrypt";
import User from "../models/User.js";
import { generateToken } from "../utils/tokens.js";

const loginController = async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const password = req.body.password || "";

    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user._id, user.role, user.email);
    res.json({
      message: "Signed in successfully",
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

export default loginController;
