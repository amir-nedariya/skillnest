const router = require("express").Router();
const { protect, authorize } = require("../middleware/auth");
const {
  getQuizzesByCourse,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
} = require("../controllers/quizController");

router.get("/course/:courseId", protect, getQuizzesByCourse);

router.post("/course/:courseId", protect, authorize("admin", "teacher"), createQuiz);
router.put("/:quizId", protect, authorize("admin", "teacher"), updateQuiz);
router.delete("/:quizId", protect, authorize("admin"), deleteQuiz);

router.post("/:quizId/submit", protect, authorize("student"), submitQuiz);

module.exports = router;