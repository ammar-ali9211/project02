import User from "../models/User.js";

const getUsersController = async (req, res) => {
  try {
    const search = (req.query.search || "").trim().toLowerCase();
    const role = req.query.role || "All";
    const users = await User.find().sort({ createdAt: 1 });

    const counts = { participant: 0, organizer: 0, admin: 0, judge: 0 };
    for (const user of users) {
      counts[user.role] += 1;
    }

    let result = users.map((user) => ({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      university: user.university,
      division: user.division,
    }));

    if (search) {
      result = result.filter(
        (user) =>
          user.name.toLowerCase().includes(search) ||
          user.email.toLowerCase().includes(search)
      );
    }
    if (role !== "All") {
      result = result.filter((user) => user.role === role);
    }

    res.json({ users: result, counts });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

export default getUsersController;
