const Quiz = require("../models/Quiz");
const QuizResult = require("../models/QuizResult");

exports.getQuizzesByCourse = async (req, res) => {
  const quizzes = await Quiz.find({ course: req.params.courseId }).sort({ createdAt: -1 });
  res.json(quizzes);
};

exports.createQuiz = async (req, res) => {
  const quiz = await Quiz.create({ course: req.params.courseId, ...req.body });
  res.status(201).json(quiz);
};

exports.updateQuiz = async (req, res) => {
  const updated = await Quiz.findByIdAndUpdate(req.params.quizId, req.body, { new: true });
  res.json(updated);
};

exports.deleteQuiz = async (req, res) => {
  await Quiz.findByIdAndDelete(req.params.quizId);
  res.json({ message: "Quiz deleted" });
};

/* Student submit */
exports.submitQuiz = async (req, res) => {
  const { answers } = req.body; // {questionIndex: selectedIndex} OR {questionId: selectedIndex}
  const quiz = await Quiz.findById(req.params.quizId);
  if (!quiz) return res.status(404).json({ message: "Quiz not found" });

  let correct = 0;

  quiz.questions.forEach((q, idx) => {
    const selected = answers[q._id] ?? answers[String(q._id)] ?? answers[idx];
    if (Number(selected) === q.correctAnswer) correct++;
  });

  const score = Math.round((correct / quiz.questions.length) * 100);
  const passed = score >= (quiz.passingScore || 70);

  const saved = await QuizResult.findOneAndUpdate(
    { student: req.user._id, quiz: quiz._id },
    { score, passed, answers },
    { upsert: true, new: true }
  );

  res.json({ score, passed, resultId: saved._id });
};