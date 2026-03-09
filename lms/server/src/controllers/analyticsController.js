const User = require("../models/User");
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");

exports.getAnalytics = async (req, res) => {
  const totalStudents = await User.countDocuments({ role: "student" });
  const totalTeachers = await User.countDocuments({ role: "teacher" });
  const totalCourses = await Course.countDocuments();
  const totalEnrollments = await Enrollment.countDocuments();

  // demo trend
  const enrollmentTrend = [
    { month: "Jan", enrollments: Math.floor(totalEnrollments * 0.3) },
    { month: "Feb", enrollments: Math.floor(totalEnrollments * 0.5) },
    { month: "Mar", enrollments: Math.floor(totalEnrollments * 0.7) },
    { month: "Apr", enrollments: totalEnrollments },
  ];

  const popularCourses = (await Course.find().limit(6)).map((c) => ({
    id: c._id,
    title: c.title,
    instructor: c.instructor,
    thumbnail: c.thumbnail || "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
    enrolledStudents: Math.floor(Math.random() * 500) + 50,
    rating: (Math.random() * 1.5 + 3.5).toFixed(1),
    lectures: Math.floor(Math.random() * 30) + 5,
  }));

  res.json({
    totalStudents,
    totalTeachers,
    totalCourses,
    totalRevenue: totalEnrollments * 10, // demo
    studentGrowth: 12,
    courseCompletionRate: 68,
    avgRating: 4.3,
    enrollmentTrend,
    popularCourses,
  });
};