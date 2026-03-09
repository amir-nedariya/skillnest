const mongoose = require("mongoose");

const quizSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    title: { type: String, required: true },
    questions: [
      {
        question: { type: String, required: true },
        options: [{ type: String, required: true }],
        correctAnswer: { type: Number, required: true }, // index
      },
    ],
    passingScore: { type: Number, default: 70 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Quiz", quizSchema);