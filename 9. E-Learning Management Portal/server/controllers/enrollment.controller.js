import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";

/**
 * @desc Enroll in course
 * @route POST /api/enroll/:courseId
 */
export const enrollCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course || course.status !== "approved")
      return res.status(400).json({ message: "Course not available" });

    const alreadyEnrolled = await Enrollment.findOne({
      student: req.user.id,
      course: course._id,
    });

    if (alreadyEnrolled)
      return res.status(400).json({ message: "Already enrolled" });

    const enrollment = await Enrollment.create({
      student: req.user.id,
      course: course._id,
    });

    res.status(201).json(enrollment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Get my enrollments
 * @route GET /api/enroll/my
 */
export const myEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({
      student: req.user.id,
    }).populate("course");

    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
