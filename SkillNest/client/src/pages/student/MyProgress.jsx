import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { enrollmentApi } from "../../api/enrollmentApi";
import { videoApi } from "../../api/videoApi";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  TrendingUp,
  Award,
  PlayCircle,
  Target,
  Calendar,
  Video,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const normalizeEnrollment = (item) => {
  const course = item?.course || {};
  return {
    ...item,
    id: item?._id || item?.id,
    courseId: course?._id || course?.id || item?.courseId,
    title: course?.title || "Untitled Course",
    description: course?.description || "No description available",
    thumbnail:
      course?.thumbnail ||
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
    instructor: course?.instructor || "Unknown Instructor",
    duration: course?.duration || "-",
    level: course?.level || "Beginner",
    category: course?.category || "-",
    lastAccessed: "2 days ago",
    enrolledDate: item?.createdAt
      ? new Date(item.createdAt).toLocaleDateString()
      : new Date().toLocaleDateString(),
    overallProgress: Number(item?.progressPercent || 0),
  };
};

const StatCard = ({ title, value, icon: Icon, tone = "blue" }) => {
  const tones = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    orange: "bg-orange-50 text-orange-700 border-orange-100",
    green: "bg-emerald-50 text-emerald-700 border-emerald-100",
    purple: "bg-violet-50 text-violet-700 border-violet-100",
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-semibold text-slate-900">{value}</h3>
        </div>
        <div
          className={cls(
            "flex h-12 w-12 items-center justify-center rounded-2xl border",
            tones[tone]
          )}
        >
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

export const MyProgress = () => {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProgressData = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true);
      else setLoading(true);

      const [summaryRes, enrollmentsRes] = await Promise.all([
        enrollmentApi.myProgressSummary(),
        enrollmentApi.myEnrollments(),
      ]);

      setSummary(summaryRes.data);

      const enrollments = enrollmentsRes.data || [];

      const enrichedCourses = await Promise.all(
        enrollments.map(async (item) => {
          const normalized = normalizeEnrollment(item);

          try {
            const videoRes = await videoApi.getCourseVideosWithProgress(
              normalized.courseId
            );
            const videos = videoRes.data || [];

            const totalVideos = videos.length;
            const completedVideos = videos.filter((v) => v.completed).length;
            const totalProgress = videos.reduce(
              (sum, v) => sum + Number(v.progress || 0),
              0
            );

            const averageProgress =
              totalVideos > 0
                ? Math.round(totalProgress / totalVideos)
                : normalized.overallProgress || 0;

            return {
              ...normalized,
              videos,
              totalVideos,
              completedVideos,
              overallProgress: averageProgress,
            };
          } catch {
            return {
              ...normalized,
              videos: [],
              totalVideos: 0,
              completedVideos: 0,
            };
          }
        })
      );

      setCourses(enrichedCourses);

      if (showToast) toast.success("Progress refreshed");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load progress");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProgressData();
  }, []);

  const totalEnrolled = summary?.enrolledCourses || courses.length || 0;
  const totalCompleted =
    summary?.completedCourses ||
    courses.filter((course) => course.overallProgress === 100).length;
  const totalInProgress =
    summary?.inProgressCourses ||
    courses.filter(
      (course) => course.overallProgress > 0 && course.overallProgress < 100
    ).length;

  const overallCompletionRate =
    summary?.overallProgress ||
    (courses.length > 0
      ? Math.round(
          courses.reduce((sum, course) => sum + course.overallProgress, 0) /
            courses.length
        )
      : 0);

  const handleContinueLearning = (courseId, videos = []) => {
    const nextVideo =
      videos.find((v) => !v.completed && Number(v.progress) > 0) ||
      videos.find((v) => !v.completed) ||
      videos[0];

    if (nextVideo) {
      const videoId = nextVideo._id || nextVideo.id;
      navigate(`/student/courses/${courseId}/video/${videoId}`);
    } else {
      navigate(`/student/courses/${courseId}`);
    }
  };

  const handleViewCourse = (courseId) => {
    navigate(`/student/courses/${courseId}`);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-6 w-52 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-3 h-4 w-72 animate-pulse rounded-lg bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="mt-4 h-8 w-20 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-5 w-44 animate-pulse rounded bg-slate-200" />
          <div className="mt-6 h-4 w-full animate-pulse rounded-full bg-slate-100" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              My Learning Progress
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track your course completion, lecture progress and achievements.
            </p>
          </div>

          <button
            onClick={() => fetchProgressData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 self-start rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={cls("h-4 w-4", refreshing && "animate-spin")} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Enrolled"
          value={totalEnrolled}
          icon={BookOpen}
          tone="blue"
        />
        <StatCard
          title="In Progress"
          value={totalInProgress}
          icon={PlayCircle}
          tone="orange"
        />
        <StatCard
          title="Completed"
          value={totalCompleted}
          icon={Award}
          tone="green"
        />
        <StatCard
          title="Completion Rate"
          value={`${overallCompletionRate}%`}
          icon={Target}
          tone="purple"
        />
      </div>

      {/* Overall Progress */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <TrendingUp className="h-5 w-5" />
            Overall Learning Progress
          </h2>
          <p className="text-sm text-slate-500">
            Average completion across all your enrolled courses
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Average Completion</span>
            <span className="font-semibold text-slate-900">
              {overallCompletionRate}%
            </span>
          </div>

          <div className="h-4 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{
                width: `${Math.max(0, Math.min(100, overallCompletionRate))}%`,
              }}
            />
          </div>

          <p className="text-xs text-slate-500">
            Keep up the momentum — every lecture completed moves you closer to mastery.
          </p>
        </div>
      </div>

      {/* Enrolled Courses Detailed Progress */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">My Enrolled Courses</h2>
          <p className="text-sm text-slate-500">
            Course-wise detailed progress and lecture completion
          </p>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-14 text-center shadow-sm">
            <BookOpen className="mx-auto h-14 w-14 text-slate-300" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              No enrolled courses yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Enroll in courses to start tracking your learning progress.
            </p>
            <button
              onClick={() => navigate("/student/courses")}
              className="mt-5 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Browse Courses
            </button>
          </div>
        ) : (
          courses.map((course) => (
            <div
              key={course.courseId}
              className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm"
            >
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                {/* Image */}
                <div className="lg:col-span-1">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="h-56 w-full object-cover lg:h-full"
                  />
                </div>

                {/* Details */}
                <div className="lg:col-span-2 p-6">
                  <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <h3 className="text-xl font-semibold text-slate-900">
                          {course.title}
                        </h3>

                        {course.overallProgress === 100 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Completed
                          </span>
                        ) : course.overallProgress > 0 ? (
                          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                            In Progress
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                            Not Started
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-slate-500">{course.description}</p>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          Enrolled: {course.enrolledDate}
                        </div>

                        <div className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          Last accessed: {course.lastAccessed}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Overall course progress */}
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span className="text-slate-600">Overall Progress</span>
                      <span className="font-semibold text-slate-900">
                        {course.overallProgress}%
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{
                          width: `${Math.max(
                            0,
                            Math.min(100, course.overallProgress || 0)
                          )}%`,
                        }}
                      />
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
                      <span>
                        {course.completedVideos} of {course.totalVideos} lectures completed
                      </span>
                      {course.overallProgress < 100 ? (
                        <span>{100 - course.overallProgress}% remaining</span>
                      ) : (
                        <span>Completed</span>
                      )}
                    </div>
                  </div>

                  {/* Lecture progress */}
                  <div className="mt-5">
                    <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                      <Video className="h-4 w-4" />
                      Lecture Progress
                    </p>

                    <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                      {(course.videos || []).length > 0 ? (
                        course.videos.map((video, index) => (
                          <div
                            key={video._id || video.id || index}
                            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3"
                          >
                            <div className="flex h-7 w-7 items-center justify-center rounded-full">
                              {video.completed ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                              ) : Number(video.progress) > 0 ? (
                                <div className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-blue-500">
                                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                                </div>
                              ) : (
                                <div className="h-5 w-5 rounded-full border-2 border-slate-300" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-3">
                                <p className="truncate text-xs text-slate-700">
                                  {index + 1}. {video.title}
                                </p>
                                <span className="text-xs text-slate-500">
                                  {video.completed
                                    ? "100%"
                                    : `${Math.round(Number(video.progress || 0))}%`}
                                </span>
                              </div>

                              {!video.completed && (
                                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-200">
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
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                          No lecture progress available yet.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Buttons */}
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      onClick={() =>
                        handleContinueLearning(course.courseId, course.videos || [])
                      }
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      <PlayCircle className="h-4 w-4" />
                      {course.overallProgress === 100
                        ? "Review Course"
                        : "Continue Learning"}
                    </button>

                    <button
                      onClick={() => handleViewCourse(course.courseId)}
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

