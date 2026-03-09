import Course from "../models/Course.js";
import Lesson from "../models/Lesson.js";

/**
 * @desc Create course (Instructor)
 * @route POST /api/instructor/course
 */
export const createCourse = async (req, res) => {
  try {
    const course = await Course.create({
      title: req.body.title,
      description: req.body.description,
      price: req.body.price,
      instructor: req.user.id,
    });

    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Update course
 * @route PUT /api/instructor/course/:id
 */
export const updateCourse = async (req, res) => {
  try {
    const course = await Course.findOne({
      _id: req.params.id,
      instructor: req.user.id,
    });

    if (!course)
      return res.status(404).json({ message: "Course not found" });

    Object.assign(course, req.body);
    await course.save();

    res.json(course);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Add lesson
 * @route POST /api/instructor/lesson
 */
export const addLesson = async (req, res) => {
  try {
    const lesson = await Lesson.create({
      title: req.body.title,
      videoUrl: req.body.videoUrl,
      course: req.body.courseId,
    });

    res.status(201).json(lesson);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Get my courses
 * @route GET /api/instructor/courses
 */
export const myCourses = async (req, res) => {
  try {
    const courses = await Course.find({
      instructor: req.user.id,
    });

    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
