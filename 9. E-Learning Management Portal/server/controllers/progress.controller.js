import Enrollment from "../models/Enrollment.js";

/**
 * @desc Save course progress
 * @route POST /api/progress/save
 */
export const saveProgress = async (req, res) => {
  try {
    const { courseId, progress } = req.body;

    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: courseId,
    });

    if (!enrollment)
      return res.status(404).json({ message: "Not enrolled in course" });

    enrollment.progress = progress;
    await enrollment.save();

    res.json({ message: "Progress saved", progress });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/**
 * @desc Get course progress
 * @route GET /api/progress/:courseId
 */
export const getProgress = async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      student: req.user.id,
      course: req.params.courseId,
    });

    if (!enrollment)
      return res.status(404).json({ message: "Progress not found" });

    res.json({ progress: enrollment.progress });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
