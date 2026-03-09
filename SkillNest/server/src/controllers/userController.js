const User = require("../models/User");
const bcrypt = require("bcryptjs");

/* ADMIN: list users by role */
exports.getUsers = async (req, res) => {
  const { role } = req.query;
  const filter = role ? { role } : {};
  const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
  res.json(users);
};

/* ADMIN: create teacher/student */
exports.createUser = async (req, res) => {
  const { name, email, password, role } = req.body;
  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: "Email already exists" });

  const user = await User.create({ name, email, password, role });
  res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
};

/* ADMIN: update user */
exports.updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, role, specialization } = req.body;

  const updated = await User.findByIdAndUpdate(
    id,
    { name, email, role, specialization },
    { new: true }
  ).select("-password");

  res.json(updated);
};

/* ADMIN: delete user */
exports.deleteUser = async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: "User deleted" });
};

/* USER: update own profile */
exports.updateMyProfile = async (req, res) => {
  const { name, phone, bio, location } = req.body;

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { name, phone, bio, location },
    { new: true }
  ).select("-password");

  res.json(updated);
};

/* USER: change password */
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id);
  const ok = await user.matchPassword(currentPassword);
  if (!ok) return res.status(400).json({ message: "Current password wrong" });

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(newPassword, salt);
  await user.save();

  res.json({ message: "Password updated" });
};