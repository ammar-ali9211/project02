import User from "../models/User.js";

const getMeController = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({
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

export default getMeController;
