const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

exports.enroll = async (req, res) => {
  const { courseId } = req.body;
  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: "Course not found" });

  const enrollment = await Enrollment.create({
    student: req.user._id,
    course: courseId,
  });

  res.status(201).json(enrollment);
};

exports.myEnrollments = async (req, res) => {
  const list = await Enrollment.find({ student: req.user._id })
    .populate("course")
    .sort({ createdAt: -1 });

  res.json(list);
};

/* Admin view enrollments */
exports.allEnrollments = async (req, res) => {
  const list = await Enrollment.find()
    .populate("student", "name email")
    .populate("course", "title");
  res.json(list);
};

/* Student dashboard progress summary */
exports.studentProgressSummary = async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id }).populate("course");

  const enrolledCourses = enrollments.length;
  const completedCourses = enrollments.filter((e) => e.status === "completed").length;
  const inProgressCourses = enrolledCourses - completedCourses;

  const overallProgress =
    enrolledCourses === 0
      ? 0
      : Math.round(enrollments.reduce((sum, e) => sum + (e.progressPercent || 0), 0) / enrolledCourses);

  res.json({
    enrolledCourses,
    completedCourses,
    inProgressCourses,
    overallProgress,
    recentActivity: [
      { activity: "Watched a lecture", course: enrollments[0]?.course?.title || "-", date: new Date().toDateString() },
    ],
  });
};