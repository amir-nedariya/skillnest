import Enrollment from "../models/Enrollment.js";
import Certificate from "../models/Certificate.js";

/**
 * @desc Student dashboard
 * @route GET /api/student/dashboard
 */
export const dashboard = async (req, res) => {
  try {
    const totalCourses = await Enrollment.countDocuments({
      student: req.user.id,
    });

    const completedCourses = await Enrollment.countDocuments({
      student: req.user.id,
      progress: 100,
    });

    res.json({
      totalCourses,
      completedCourses,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Enrolled courses
 * @route GET /api/student/courses
 */
export const myCourses = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({
      student: req.user.id,
    }).populate("course");

    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc My certificates
 * @route GET /api/student/certificates
 */
export const myCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({
      student: req.user.id,
    }).populate("course", "title");

    res.json(certificates);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
