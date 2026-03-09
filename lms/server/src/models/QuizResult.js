const mongoose = require("mongoose");

const quizResultSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
    score: { type: Number, required: true },
    passed: { type: Boolean, default: false },
    answers: { type: Object, default: {} }, // questionId -> selectedIndex
  },
  { timestamps: true }
);

quizResultSchema.index({ student: 1, quiz: 1 }, { unique: true });

module.exports = mongoose.model("QuizResult", quizResultSchema);