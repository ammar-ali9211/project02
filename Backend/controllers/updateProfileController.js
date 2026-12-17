import User from "../models/User.js";

const updateProfileController = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (
      req.body.email &&
      req.body.email.trim().toLowerCase() !== user.email
    ) {
      return res.status(400).json({ message: "Email cannot be changed" });
    }
    if (req.body.division && req.body.division !== user.division) {
      return res
        .status(400)
        .json({ message: "Academic division cannot be changed" });
    }

    const name = (req.body.name || "").trim();
    const university = (req.body.university || "").trim();
    if (!name || !university) {
      return res
        .status(400)
        .json({ message: "Name and university are required" });
    }

    user.name = name;
    user.university = university;
    await user.save();

    res.json({
      message: "Profile saved",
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

export default updateProfileController;
