import React, { useEffect, useMemo, useState } from "react";
import { courseApi } from "../../api/courseApi";
import { quizApi } from "../../api/quizApi";
import {
  Plus,
  Trash2,
  Edit2,
  HelpCircle,
  Search,
  RefreshCw,
  BookOpen,
  ClipboardList,
  CheckCircle2,
  X,
} from "lucide-react";
import { toast } from "sonner";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const blankQuestion = () => ({
  question: "",
  options: ["", "", "", ""],
  correctAnswer: 0,
});

const initialForm = {
  title: "",
  questions: [blankQuestion()],
};

const normalizeId = (item) => ({
  ...item,
  id: item?._id || item?.id,
});

export const ManageQuizzes = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [quizzes, setQuizzes] = useState([]);

  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);

  const [formData, setFormData] = useState(initialForm);

  const fetchCourses = async () => {
    try {
      setLoadingCourses(true);
      const res = await courseApi.getCourses();
      const normalized = (res.data || []).map(normalizeId);
      setCourses(normalized);

      if (normalized.length > 0) {
        setSelectedCourseId((prev) => prev || normalized[0].id);
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load courses");
    } finally {
      setLoadingCourses(false);
    }
  };

  const fetchQuizzes = async (courseId, showToast = false) => {
    if (!courseId) return;

    try {
      setLoadingQuizzes(true);
      const res = await quizApi.getQuizzesByCourse(courseId);
      const normalized = (res.data || []).map(normalizeId);
      setQuizzes(normalized);
      if (showToast) toast.success("Quizzes refreshed");
    } catch (error) {
      setQuizzes([]);
      toast.error(error?.response?.data?.message || "Failed to load quizzes");
    } finally {
      setLoadingQuizzes(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourseId) fetchQuizzes(selectedCourseId);
  }, [selectedCourseId]);

  const selectedCourse = useMemo(
    () => courses.find((course) => course.id === selectedCourseId),
    [courses, selectedCourseId]
  );

  const filteredQuizzes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return quizzes;

    return quizzes.filter((quiz) => {
      return (
        quiz.title?.toLowerCase().includes(q) ||
        quiz.questions?.some((question) =>
          question.question?.toLowerCase().includes(q)
        )
      );
    });
  }, [quizzes, searchTerm]);

  const stats = useMemo(() => {
    const totalQuizzes = quizzes.length;
    const totalQuestions = quizzes.reduce(
      (sum, quiz) => sum + (quiz.questions?.length || 0),
      0
    );

    return {
      totalQuizzes,
      totalQuestions,
      avgQuestions:
        totalQuizzes > 0 ? Math.round(totalQuestions / totalQuizzes) : 0,
    };
  }, [quizzes]);

  const openCreateDialog = () => {
    setEditingQuiz(null);
    setFormData({
      title: "",
      questions: [blankQuestion()],
    });
    setIsDialogOpen(true);
  };

  const openEditDialog = (quiz) => {
    setEditingQuiz(quiz);
    setFormData({
      title: quiz.title || "",
      questions:
        quiz.questions?.length > 0
          ? quiz.questions.map((q) => ({
              question: q.question || "",
              options:
                q.options?.length === 4
                  ? [...q.options]
                  : [
                      q.options?.[0] || "",
                      q.options?.[1] || "",
                      q.options?.[2] || "",
                      q.options?.[3] || "",
                    ],
              correctAnswer:
                typeof q.correctAnswer === "number" ? q.correctAnswer : 0,
            }))
          : [blankQuestion()],
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;
    setEditingQuiz(null);
    setFormData(initialForm);
    setIsDialogOpen(false);
  };

  const handleTitleChange = (e) => {
    setFormData((prev) => ({ ...prev, title: e.target.value }));
  };

  const handleAddQuestion = () => {
    setFormData((prev) => ({
      ...prev,
      questions: [...prev.questions, blankQuestion()],
    }));
  };

  const handleRemoveQuestion = (index) => {
    setFormData((prev) => ({
      ...prev,
      questions:
        prev.questions.length === 1
          ? [blankQuestion()]
          : prev.questions.filter((_, i) => i !== index),
    }));
  };

  const handleQuestionChange = (index, value) => {
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) =>
        i === index ? { ...q, question: value } : q
      ),
    }));
  };

  const handleOptionChange = (questionIndex, optionIndex, value) => {
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) => {
        if (i !== questionIndex) return q;
        const nextOptions = [...q.options];
        nextOptions[optionIndex] = value;
        return { ...q, options: nextOptions };
      }),
    }));
  };

  const handleCorrectAnswerChange = (questionIndex, optionIndex) => {
    setFormData((prev) => ({
      ...prev,
      questions: prev.questions.map((q, i) =>
        i === questionIndex ? { ...q, correctAnswer: optionIndex } : q
      ),
    }));
  };

  const validateForm = () => {
    if (!selectedCourseId) return "Please select a course";
    if (!formData.title.trim()) return "Quiz title is required";
    if (!formData.questions.length) return "At least one question is required";

    for (let i = 0; i < formData.questions.length; i++) {
      const q = formData.questions[i];

      if (!q.question.trim()) {
        return `Question ${i + 1} text is required`;
      }

      if (!Array.isArray(q.options) || q.options.length !== 4) {
        return `Question ${i + 1} must have 4 options`;
      }

      for (let j = 0; j < q.options.length; j++) {
        if (!q.options[j].trim()) {
          return `Option ${j + 1} in Question ${i + 1} is required`;
        }
      }
    }

    return null;
  };

  const buildPayload = () => ({
    title: formData.title.trim(),
    questions: formData.questions.map((q) => ({
      question: q.question.trim(),
      options: q.options.map((opt) => opt.trim()),
      correctAnswer: Number(q.correctAnswer),
    })),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errorMsg = validateForm();
    if (errorMsg) {
      toast.error(errorMsg);
      return;
    }

    try {
      setSaving(true);
      const payload = buildPayload();

      if (editingQuiz) {
        await quizApi.updateQuiz(editingQuiz.id, payload);
        toast.success("Quiz updated successfully");
      } else {
        await quizApi.createQuiz(selectedCourseId, payload);
        toast.success("Quiz created successfully");
      }

      closeDialog();
      fetchQuizzes(selectedCourseId);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to save quiz");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuiz = async (quiz) => {
    const ok = window.confirm(`Delete "${quiz.title}" ?`);
    if (!ok) return;

    try {
      await quizApi.deleteQuiz(quiz.id);
      toast.success("Quiz deleted successfully");
      fetchQuizzes(selectedCourseId);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete quiz");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Manage Quizzes
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Create, edit and organize course quizzes and assessments.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => fetchQuizzes(selectedCourseId, true)}
              disabled={!selectedCourseId}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>

            <button
              onClick={openCreateDialog}
              disabled={!selectedCourseId}
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              Create Quiz
            </button>
          </div>
        </div>
      </div>

      {/* Course + stats */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-4">
        {/* Left course panel */}
        <div className="xl:col-span-1 rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Select Course</h2>
            <p className="text-sm text-slate-500">
              Choose a course to manage quizzes
            </p>
          </div>

          {loadingCourses ? (
            <div className="space-y-3">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center">
              <BookOpen className="mx-auto h-10 w-10 text-slate-300" />
              <p className="mt-3 text-sm text-slate-500">No courses available</p>
            </div>
          ) : (
            <div className="space-y-2">
              {courses.map((course) => {
                const active = selectedCourseId === course.id;
                return (
                  <button
                    key={course.id}
                    onClick={() => setSelectedCourseId(course.id)}
                    className={cls(
                      "w-full rounded-2xl border px-4 py-3 text-left transition",
                      active
                        ? "border-blue-200 bg-blue-50"
                        : "border-slate-200 bg-slate-50 hover:bg-slate-100"
                    )}
                  >
                    <p
                      className={cls(
                        "line-clamp-1 text-sm font-semibold",
                        active ? "text-blue-700" : "text-slate-900"
                      )}
                    >
                      {course.title}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                      {course.instructor}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right content */}
        <div className="xl:col-span-3 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Selected Course</p>
                  <h3 className="mt-2 line-clamp-1 text-lg font-semibold text-slate-900">
                    {selectedCourse?.title || "No course selected"}
                  </h3>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <BookOpen className="h-6 w-6" />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Quizzes</p>
                  <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                    {stats.totalQuizzes}
                  </h3>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                  <ClipboardList className="h-6 w-6" />
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Avg Questions / Quiz</p>
                  <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                    {stats.avgQuestions}
                  </h3>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
                  <HelpCircle className="h-6 w-6" />
                </div>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search quiz by title or question..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white"
              />
            </div>
          </div>

          {/* Quiz list */}
          <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-900">
                {selectedCourse?.title || "Course Quizzes"}
              </h2>
              <p className="text-sm text-slate-500">
                Create question sets and maintain online assessments
              </p>
            </div>

            {loadingQuizzes ? (
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-100" />
                ))}
              </div>
            ) : !selectedCourseId ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
                <ClipboardList className="mx-auto h-12 w-12 text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">
                  Please select a course to manage quizzes
                </p>
              </div>
            ) : filteredQuizzes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
                <HelpCircle className="mx-auto h-12 w-12 text-slate-300" />
                <h3 className="mt-4 text-lg font-semibold text-slate-900">
                  No quizzes found
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Create the first quiz for this course.
                </p>
                <button
                  onClick={openCreateDialog}
                  className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Plus className="h-4 w-4" />
                  Create Quiz
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredQuizzes.map((quiz, index) => (
                  <div
                    key={quiz.id}
                    className="rounded-3xl border border-slate-200 bg-slate-50 p-5 transition hover:bg-white"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="mb-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                            Quiz {index + 1}
                          </span>
                          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                            {quiz.questions?.length || 0} Questions
                          </span>
                        </div>

                        <h3 className="text-lg font-semibold text-slate-900">
                          {quiz.title}
                        </h3>

                        <div className="mt-4 space-y-3">
                          {(quiz.questions || []).map((question, qIndex) => (
                            <div
                              key={question._id || qIndex}
                              className="rounded-2xl border border-slate-200 bg-white p-4"
                            >
                              <p className="text-sm font-medium text-slate-900">
                                {qIndex + 1}. {question.question}
                              </p>

                              <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
                                {(question.options || []).map((option, optIndex) => {
                                  const isCorrect =
                                    Number(question.correctAnswer) === optIndex;

                                  return (
                                    <div
                                      key={optIndex}
                                      className={cls(
                                        "rounded-xl border px-3 py-2 text-xs font-medium",
                                        isCorrect
                                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                          : "border-slate-200 bg-slate-50 text-slate-600"
                                      )}
                                    >
                                      <span className="mr-1 font-semibold">
                                        {String.fromCharCode(65 + optIndex)}.
                                      </span>
                                      {option}
                                      {isCorrect ? (
                                        <span className="ml-2 inline-flex items-center gap-1">
                                          <CheckCircle2 className="h-3.5 w-3.5" />
                                          Correct
                                        </span>
                                      ) : null}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 md:ml-4">
                        <button
                          onClick={() => openEditDialog(quiz)}
                          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </button>

                        <button
                          onClick={() => handleDeleteQuiz(quiz)}
                          className="inline-flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  {editingQuiz ? "Edit Quiz" : "Create New Quiz"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editingQuiz
                    ? "Update quiz questions and correct answers."
                    : "Build a quiz with questions and answer options."}
                </p>
              </div>

              <button
                onClick={closeDialog}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="max-h-[calc(92vh-88px)] overflow-y-auto"
            >
              <div className="space-y-6 px-6 py-5">
                {/* Quiz title */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Quiz Title
                  </label>
                  <input
                    value={formData.title}
                    onChange={handleTitleChange}
                    placeholder="e.g. HTML Basics Quiz"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                </div>

                {/* Questions header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      Questions
                    </h3>
                    <p className="text-sm text-slate-500">
                      Add at least one question with 4 options
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddQuestion}
                    className="inline-flex items-center gap-2 self-start rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Plus className="h-4 w-4" />
                    Add Question
                  </button>
                </div>

                {/* Questions list */}
                <div className="space-y-5">
                  {formData.questions.map((question, qIndex) => (
                    <div
                      key={qIndex}
                      className="rounded-[24px] border border-slate-200 bg-slate-50 p-5"
                    >
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div>
                          <h4 className="text-base font-semibold text-slate-900">
                            Question {qIndex + 1}
                          </h4>
                          <p className="text-xs text-slate-500">
                            Select one correct answer
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveQuestion(qIndex)}
                          className="inline-flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                        >
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </button>
                      </div>

                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-slate-700">
                            Question Text
                          </label>
                          <textarea
                            value={question.question}
                            onChange={(e) =>
                              handleQuestionChange(qIndex, e.target.value)
                            }
                            rows={3}
                            placeholder="Enter the question..."
                            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500"
                          />
                        </div>

                        <div className="space-y-3">
                          <label className="text-sm font-medium text-slate-700">
                            Answer Options
                          </label>

                          {question.options.map((option, optIndex) => {
                            const selected =
                              Number(question.correctAnswer) === optIndex;

                            return (
                              <div
                                key={optIndex}
                                className={cls(
                                  "flex flex-col gap-3 rounded-2xl border p-3 md:flex-row md:items-center",
                                  selected
                                    ? "border-blue-200 bg-blue-50"
                                    : "border-slate-200 bg-white"
                                )}
                              >
                                <div className="flex items-center gap-3">
                                  <input
                                    type="radio"
                                    name={`correct-answer-${qIndex}`}
                                    checked={selected}
                                    onChange={() =>
                                      handleCorrectAnswerChange(qIndex, optIndex)
                                    }
                                    className="h-4 w-4 cursor-pointer"
                                  />

                                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-700">
                                    {String.fromCharCode(65 + optIndex)}
                                  </span>
                                </div>

                                <input
                                  value={option}
                                  onChange={(e) =>
                                    handleOptionChange(
                                      qIndex,
                                      optIndex,
                                      e.target.value
                                    )
                                  }
                                  placeholder={`Option ${optIndex + 1}`}
                                  className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-blue-500"
                                />

                                {selected ? (
                                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    Correct Answer
                                  </span>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-5">
                <button
                  type="button"
                  onClick={closeDialog}
                  disabled={saving}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" />
                      {editingQuiz ? "Update Quiz" : "Create Quiz"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

