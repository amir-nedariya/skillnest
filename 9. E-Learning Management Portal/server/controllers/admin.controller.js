import User from "../models/User.js";
import Course from "../models/Course.js";

/* =====================================================
   USERS
===================================================== */

/**
 * @desc Get all users (admin)
 * @route GET /api/admin/users
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Change user role
 * @route PUT /api/admin/user/:id/role
 */
export const changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;

    const user = await User.findById(req.params.id);
    if (!user)
      return res.status(404).json({ message: "User not found" });

    user.role = role;
    await user.save();

    res.json({
      message: "User role updated successfully",
      user,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Delete user
 * @route DELETE /api/admin/user/:id
 */
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* =====================================================
   COURSES
===================================================== */

/**
 * @desc Get all courses (admin)
 * @route GET /api/admin/courses
 */
export const getAdminCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .populate("instructor", "name email")
      .sort({ createdAt: -1 });

    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Get pending courses
 * @route GET /api/admin/courses/pending
 */
export const getPendingCourses = async (req, res) => {
  try {
    const courses = await Course.find({
      status: "draft",
    })
      .populate("instructor", "name email")
      .sort({ createdAt: -1 });

    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Approve course
 * @route PUT /api/admin/course/:id/approve
 */
export const approveCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course)
      return res.status(404).json({ message: "Course not found" });

    course.status = "approved";
    await course.save();

    res.json({
      message: "Course approved successfully",
      course,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Reject course
 * @route PUT /api/admin/course/:id/reject
 */
export const rejectCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course)
      return res.status(404).json({ message: "Course not found" });

    course.status = "rejected";
    await course.save();

    res.json({
      message: "Course rejected successfully",
      course,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Admin dashboard stats
 * @route GET /api/admin/dashboard
 */
export const getAdminDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalCourses = await Course.countDocuments();
    const pendingCourses = await Course.countDocuments({
      status: "draft",
    });

    res.json({
      totalUsers,
      totalCourses,
      pendingCourses,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
