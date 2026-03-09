import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { quizApi } from "../../api/quizApi";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Award,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const normalizeQuiz = (quiz) => ({
  ...quiz,
  id: quiz?._id || quiz?.id,
  questions: (quiz?.questions || []).map((q) => ({
    ...q,
    id: q?._id || q?.id,
    correctAnswer: Number(q?.correctAnswer ?? 0),
    options: Array.isArray(q?.options) ? q.options : [],
  })),
});

export const QuizPage = () => {
  const { courseId, quizId } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  const fetchQuiz = async () => {
    try {
      setLoading(true);

      const res = await quizApi.getQuizzesByCourse(courseId);
      const quizzes = (res.data || []).map(normalizeQuiz);
      const selectedQuiz =
        quizzes.find((q) => String(q.id) === String(quizId)) || null;

      setQuiz(selectedQuiz);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load quiz");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (courseId && quizId) {
      fetchQuiz();
    }
  }, [courseId, quizId]);

  const totalQuestions = quiz?.questions?.length || 0;
  const question = quiz?.questions?.[currentQuestion];
  const progress =
    totalQuestions > 0 ? ((currentQuestion + 1) / totalQuestions) * 100 : 0;

  const answeredCount = useMemo(
    () => Object.keys(answers).length,
    [answers]
  );

  const handleAnswerSelect = (questionId, answerIndex) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answerIndex,
    }));
  };

  const handleNext = () => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (!quiz) return;

    if (answeredCount < totalQuestions) {
      toast.error("Please answer all questions before submitting");
      return;
    }

    try {
      setSubmitting(true);

      const res = await quizApi.submitQuiz(quiz.id, answers);
      const data = res.data;

      setResult(data);
      setIsSubmitted(true);

      if (data?.passed) {
        toast.success(`Congratulations! You scored ${data.score}%`);
      } else {
        toast.error(`You scored ${data.score}%. Try again!`);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to submit quiz");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentQuestion(0);
    setIsSubmitted(false);
    setResult(null);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-40 animate-pulse rounded-2xl bg-slate-100" />
        <div className="mx-auto max-w-3xl rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
          <div className="mt-6 h-4 w-full animate-pulse rounded-full bg-slate-100" />
          <div className="mt-8 h-6 w-3/4 animate-pulse rounded bg-slate-200" />
          <div className="mt-6 space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-100" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-14 text-center shadow-sm">
        <XCircle className="mx-auto h-14 w-14 text-slate-300" />
        <h3 className="mt-4 text-lg font-semibold text-slate-900">
          Quiz not found
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          This quiz may have been removed or is unavailable.
        </p>
        <button
          onClick={() => navigate(`/student/courses/${courseId}`)}
          className="mt-5 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Back to Course
        </button>
      </div>
    );
  }

  if (isSubmitted && result) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <button
          onClick={() => navigate(`/student/courses/${courseId}`)}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Course
        </button>

        <div className="rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mb-5 flex justify-center">
            {result.passed ? (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-emerald-100">
                <Award className="h-12 w-12 text-emerald-600" />
              </div>
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-full bg-red-100">
                <XCircle className="h-12 w-12 text-red-600" />
              </div>
            )}
          </div>

          <h2 className="text-2xl font-semibold text-slate-900">
            {result.passed ? "Quiz Passed!" : "Quiz Not Passed"}
          </h2>

          <div className="mt-6">
            <p className="text-5xl font-semibold text-slate-900">
              {result.score}%
            </p>
            <p className="mt-1 text-sm text-slate-500">Your Score</p>
          </div>

          <div className="mt-6 space-y-2">
            <div className="flex justify-between text-sm text-slate-500">
              <span>Passing Score: 70%</span>
              <span>Your Score: {result.score}%</span>
            </div>

            <div className="h-3 overflow-hidden rounded-full bg-slate-200">
              <div
                className={cls(
                  "h-full rounded-full",
                  result.passed ? "bg-emerald-600" : "bg-red-500"
                )}
                style={{
                  width: `${Math.max(0, Math.min(100, Number(result.score || 0)))}%`,
                }}
              />
            </div>
          </div>

          {result.passed ? (
            <div className="mt-6 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-700">
              Great job! You've successfully completed this quiz. Continue with
              the next lesson.
            </div>
          ) : (
            <div className="mt-6 rounded-2xl bg-red-50 p-4 text-sm text-red-700">
              Don’t worry. Review the course materials and try again.
            </div>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={handleRetake}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Retake Quiz
            </button>

            <button
              onClick={() => navigate(`/student/courses/${courseId}`)}
              className="rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Back to Course
            </button>
          </div>
        </div>

        {/* Answer Review */}
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Answer Review</h3>

          <div className="mt-5 space-y-4">
            {quiz.questions.map((q, index) => {
              const userAnswer = answers[q.id];
              const isCorrect = Number(userAnswer) === Number(q.correctAnswer);

              return (
                <div
                  key={q.id}
                  className={cls(
                    "rounded-3xl border-2 p-4",
                    isCorrect
                      ? "border-emerald-200 bg-emerald-50"
                      : "border-red-200 bg-red-50"
                  )}
                >
                  <div className="flex items-start gap-3">
                    {isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-600" />
                    ) : (
                      <XCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" />
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900">
                        Question {index + 1}: {q.question}
                      </p>

                      <p className="mt-2 text-sm text-slate-700">
                        <span
                          className={cls(
                            "font-semibold",
                            isCorrect ? "text-emerald-700" : "text-red-700"
                          )}
                        >
                          Your answer:
                        </span>{" "}
                        {q.options?.[userAnswer] ?? "Not answered"}
                      </p>

                      {!isCorrect && (
                        <p className="mt-1 text-sm text-emerald-700">
                          <span className="font-semibold">Correct answer:</span>{" "}
                          {q.options?.[q.correctAnswer]}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <button
        onClick={() => navigate(`/student/courses/${courseId}`)}
        className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Course
      </button>

      {/* Quiz Card */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">{quiz.title}</h2>
            <p className="mt-1 text-sm text-slate-500">
              Question {currentQuestion + 1} of {totalQuestions}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 px-3 py-2 text-sm font-medium text-slate-600">
            Answered {answeredCount}/{totalQuestions}
          </div>
        </div>

        <div className="mb-6 h-2.5 overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-blue-600"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>

        {question && (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                {question.question}
              </h3>
            </div>

            <div className="space-y-3">
              {question.options.map((option, index) => {
                const selected = Number(answers[question.id]) === index;

                return (
                  <label
                    key={index}
                    className={cls(
                      "flex cursor-pointer items-center gap-3 rounded-2xl border-2 p-4 transition",
                      selected
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                    )}
                  >
                    <input
                      type="radio"
                      name={`question-${question.id}`}
                      value={index}
                      checked={selected}
                      onChange={() => handleAnswerSelect(question.id, index)}
                      className="h-4 w-4 cursor-pointer"
                    />

                    <span className="flex-1 text-sm text-slate-800">{option}</span>
                  </label>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-4">
              <button
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>

              {currentQuestion === totalQuestions - 1 ? (
                <button
                  onClick={handleSubmit}
                  disabled={submitting || answers[question.id] === undefined}
                  className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Quiz"
                  )}
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  disabled={answers[question.id] === undefined}
                  className="rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Next Question
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Question Navigation */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Question Overview
        </h3>

        <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
          {quiz.questions.map((q, index) => {
            const selected = currentQuestion === index;
            const answered = answers[q.id] !== undefined;

            return (
              <button
                key={q.id}
                onClick={() => setCurrentQuestion(index)}
                className={cls(
                  "flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-semibold transition",
                  selected
                    ? "bg-blue-600 text-white"
                    : answered
                    ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                )}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

