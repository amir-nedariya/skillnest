import Course from "../models/Course.js";

/**
 * @desc    Create Course (Instructor)
 * @route   POST /api/courses
 */
export const createCourse = async (req, res) => {
  try {
    const course = await Course.create({
      title: req.body.title,
      description: req.body.description,
      price: req.body.price,
      instructor: req.user.id,
    });

    res.status(201).json({
      message: "Course created, waiting for admin approval",
      course,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all approved courses
 * @route   GET /api/courses
 */
export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({ status: "approved" })
      .populate("instructor", "name email");

    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get course by ID
 * @route   GET /api/courses/:id
 */
export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("instructor", "name email");

    if (!course)
      return res.status(404).json({ message: "Course not found" });

    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
