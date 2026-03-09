import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { courseApi } from "../../api/courseApi";
import { videoApi } from "../../api/videoApi";
import { quizApi } from "../../api/quizApi";
import { enrollmentApi } from "../../api/enrollmentApi";
import {
  Users,
  Star,
  Clock,
  BookOpen,
  Play,
  CheckCircle2,
  ArrowLeft,
  RefreshCw,
  FileQuestion,
} from "lucide-react";
import { toast } from "sonner";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const normalizeCourse = (course) => ({
  ...course,
  id: course?._id || course?.id,
});

const normalizeVideo = (video) => ({
  ...video,
  id: video?._id || video?.id,
  progress: Number(video?.progress || 0),
  completed: Boolean(video?.completed),
});

const normalizeQuiz = (quiz) => ({
  ...quiz,
  id: quiz?._id || quiz?.id,
  questions: Array.isArray(quiz?.questions) ? quiz.questions : [],
});

export const CourseDetails = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [videoLectures, setVideoLectures] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);

  const fetchCourseData = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true);
      else setLoading(true);

      const [courseRes, videosRes, quizzesRes, enrollmentsRes] = await Promise.all([
        courseApi.getCourseById(courseId),
        videoApi.getCourseVideosWithProgress(courseId),
        quizApi.getQuizzesByCourse(courseId),
        enrollmentApi.myEnrollments().catch(() => ({ data: [] })),
      ]);

      const normalizedCourse = normalizeCourse(courseRes.data);
      const normalizedVideos = (videosRes.data || [])
        .map(normalizeVideo)
        .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
      const normalizedQuizzes = (quizzesRes.data || []).map(normalizeQuiz);

      const enrolledCourseIds = (enrollmentsRes.data || []).map((item) => {
        const cId =
          item?.course?._id || item?.course?.id || item?.course || item?.courseId;
        return String(cId);
      });

      setCourse(normalizedCourse);
      setVideoLectures(normalizedVideos);
      setQuizzes(normalizedQuizzes);
      setIsEnrolled(enrolledCourseIds.includes(String(courseId)));

      if (showToast) toast.success("Course refreshed");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load course");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (courseId) fetchCourseData();
  }, [courseId]);

  const handleEnroll = async () => {
    try {
      setEnrolling(true);
      await enrollmentApi.enroll(courseId);
      setIsEnrolled(true);
      toast.success("Successfully enrolled in the course!");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Enrollment failed");
    } finally {
      setEnrolling(false);
    }
  };

  const handleStartLecture = (videoId) => {
    if (!videoId) {
      toast.error("No lectures available");
      return;
    }
    navigate(`/student/courses/${courseId}/video/${videoId}`);
  };

  const handleStartQuiz = (quizId) => {
    navigate(`/student/courses/${courseId}/quiz/${quizId}`);
  };

  const overallVideoProgress = useMemo(() => {
    if (!videoLectures.length) return 0;
    const total = videoLectures.reduce((sum, v) => sum + Number(v.progress || 0), 0);
    return Math.round(total / videoLectures.length);
  }, [videoLectures]);

  const completedVideoCount = useMemo(
    () => videoLectures.filter((v) => v.completed).length,
    [videoLectures]
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-40 animate-pulse rounded-2xl bg-slate-100" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
            <div className="mt-5 h-6 w-2/3 animate-pulse rounded bg-slate-200" />
            <div className="mt-3 h-4 w-full animate-pulse rounded bg-slate-100" />
            <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="h-6 w-36 animate-pulse rounded bg-slate-200" />
            <div className="mt-6 h-24 animate-pulse rounded-2xl bg-slate-100" />
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-14 text-center shadow-sm">
        <BookOpen className="mx-auto h-14 w-14 text-slate-300" />
        <h3 className="mt-4 text-lg font-semibold text-slate-900">
          Course not found
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          This course may have been removed or is unavailable.
        </p>
        <button
          onClick={() => navigate("/student/courses")}
          className="mt-5 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Back to Courses
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => navigate("/student/courses")}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Courses
        </button>

        <button
          onClick={() => fetchCourseData(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={cls("h-4 w-4", refreshing && "animate-spin")} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Header Section */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">
            <img
              src={
                course.thumbnail ||
                "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800"
              }
              alt={course.title}
              className="h-64 w-full object-cover"
            />

            <div className="p-6">
              <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="min-w-0 flex-1">
                  <h1 className="text-2xl font-semibold text-slate-900">
                    {course.title}
                  </h1>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    {course.description}
                  </p>
                </div>

                <span className="self-start rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                  {course.level || "Beginner"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <div className="rounded-2xl bg-slate-50 p-4 text-center">
                  <BookOpen className="mx-auto mb-2 h-6 w-6 text-blue-600" />
                  <p className="text-xs text-slate-500">Lectures</p>
                  <p className="mt-1 text-lg font-semibold text-slate-900">
                    {course.lectures || videoLectures.length || 0}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4 text-center">
                  <Clock className="mx-auto mb-2 h-6 w-6 text-orange-600" />
                  <p className="text-xs text-slate-500">Duration</p>
                  <p className="mt-1 text-lg font-semibold text-slate-900">
                    {course.duration || "-"}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4 text-center">
                  <Users className="mx-auto mb-2 h-6 w-6 text-emerald-600" />
                  <p className="text-xs text-slate-500">Students</p>
                  <p className="mt-1 text-lg font-semibold text-slate-900">
                    {course.enrolledStudents || 0}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-50 p-4 text-center">
                  <Star className="mx-auto mb-2 h-6 w-6 fill-current text-amber-500" />
                  <p className="text-xs text-slate-500">Rating</p>
                  <p className="mt-1 text-lg font-semibold text-slate-900">
                    {course.rating || 4.5}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl bg-blue-50 p-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs text-slate-500">Instructor</p>
                    <p className="mt-1 text-base font-semibold text-slate-900">
                      {course.instructor || "Unknown Instructor"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Category</p>
                    <p className="mt-1 text-base font-semibold text-slate-900">
                      {course.category || "-"}
                    </p>
                  </div>
                </div>
              </div>

              {isEnrolled && (
                <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-slate-500">Course Progress</span>
                    <span className="font-semibold text-slate-900">
                      {overallVideoProgress}%
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${overallVideoProgress}%` }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {completedVideoCount} of {videoLectures.length} lectures completed
                    </span>
                    <span>{quizzes.length} quizzes available</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Enrollment Card */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Course Access</h2>

            {!isEnrolled ? (
              <div className="mt-4 space-y-4">
                <p className="text-sm leading-6 text-slate-500">
                  Enroll in this course to access all video lectures, quizzes and
                  learning materials.
                </p>

                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {enrolling ? "Enrolling..." : "Enroll Now"}
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 p-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <span className="text-sm font-medium text-emerald-700">
                    You are enrolled
                  </span>
                </div>

                <button
                  onClick={() => handleStartLecture(videoLectures[0]?.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  <Play className="h-4 w-4" />
                  Start Learning
                </button>

                <button
                  onClick={() => navigate("/student/my-courses")}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Go to My Courses
                </button>
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Included
              </p>
              <div className="mt-3 space-y-2 text-sm text-slate-600">
                <p>• {videoLectures.length} video lectures</p>
                <p>• {quizzes.length} quizzes and assessments</p>
                <p>• Progress tracking</p>
                <p>• Course completion path</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Content */}
      {isEnrolled && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Video Lectures */}
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Video Lectures
              </h2>
              <p className="text-sm text-slate-500">
                Watch lectures in sequence and track progress
              </p>
            </div>

            {videoLectures.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                <BookOpen className="mx-auto h-12 w-12 text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">
                  No video lectures available yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {videoLectures.map((video, index) => (
                  <div
                    key={video.id}
                    onClick={() => handleStartLecture(video.id)}
                    className="flex cursor-pointer items-center gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:bg-white"
                  >
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-blue-100">
                      {video.completed ? (
                        <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                      ) : (
                        <Play className="h-6 w-6 text-blue-600" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <span className="text-xs text-slate-400">
                          Lecture {index + 1}
                        </span>
                        {video.completed && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        )}
                      </div>

                      <p className="line-clamp-1 text-sm font-medium text-slate-900">
                        {video.title}
                      </p>

                      <div className="mt-2 flex items-center gap-3">
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="h-3 w-3" />
                          <span>{video.duration}</span>
                        </div>

                        {video.progress > 0 && (
                          <div className="flex flex-1 items-center gap-2">
                            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                              <div
                                className="h-full rounded-full bg-blue-600"
                                style={{
                                  width: `${Math.max(
                                    0,
                                    Math.min(100, Number(video.progress || 0))
                                  )}%`,
                                }}
                              />
                            </div>
                            <span className="text-xs text-slate-500">
                              {Math.round(video.progress)}%
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <button className="rounded-2xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700">
                      {video.completed
                        ? "Rewatch"
                        : video.progress > 0
                        ? "Continue"
                        : "Watch"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quizzes */}
          <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5">
              <h2 className="text-lg font-semibold text-slate-900">Quizzes</h2>
              <p className="text-sm text-slate-500">
                Assess your understanding through quizzes
              </p>
            </div>

            {quizzes.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center">
                <FileQuestion className="mx-auto h-12 w-12 text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">
                  No quizzes available yet.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {quizzes.map((quiz, index) => (
                  <div
                    key={quiz.id}
                    className="flex items-center gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4 transition hover:bg-white"
                  >
                    <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-violet-100">
                      <FileQuestion className="h-6 w-6 text-violet-600" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-400">Quiz {index + 1}</p>
                      <p className="line-clamp-1 text-sm font-medium text-slate-900">
                        {quiz.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {quiz.questions.length} questions
                      </p>
                    </div>

                    <button
                      onClick={() => handleStartQuiz(quiz.id)}
                      className="rounded-2xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                    >
                      Start Quiz
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

