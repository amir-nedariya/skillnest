import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { enrollmentApi } from "../../api/enrollmentApi";
import { videoApi } from "../../api/videoApi";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  PlayCircle,
  Award,
  Calendar,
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
    enrolledDate:
      item?.createdAt
        ? new Date(item.createdAt).toLocaleDateString()
        : new Date().toLocaleDateString(),
    overallProgress: Number(item?.progressPercent || 0),
    status: item?.status || "enrolled",
  };
};

const CourseGrid = ({ courses, onContinue, onView }) => {
  if (courses.length === 0) {
    return (
      <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-14 text-center shadow-sm">
        <BookOpen className="mx-auto h-14 w-14 text-slate-300" />
        <h3 className="mt-4 text-lg font-semibold text-slate-900">
          No courses in this category
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Enroll in courses to see them here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {courses.map((course) => (
        <div
          key={course.courseId}
          className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <img
            src={course.thumbnail}
            alt={course.title}
            className="h-48 w-full object-cover"
          />

          <div className="p-5">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="line-clamp-2 text-lg font-semibold text-slate-900">
                  {course.title}
                </h3>
              </div>

              {course.overallProgress === 100 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Done
                </span>
              )}
            </div>

            <p className="line-clamp-2 text-sm text-slate-500">
              {course.description}
            </p>

            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Progress</span>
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

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  {course.overallProgress === 100
                    ? "Completed"
                    : `${100 - course.overallProgress}% remaining`}
                </span>
                <span>{course.duration}</span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
              <div className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>Enrolled {course.enrolledDate}</span>
              </div>

              <div className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                <span>{course.level}</span>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                onClick={() => onContinue(course.courseId)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <PlayCircle className="h-4 w-4" />
                {course.overallProgress === 100
                  ? "Review"
                  : course.overallProgress > 0
                  ? "Continue"
                  : "Start"}
              </button>

              <button
                onClick={() => onView(course.courseId)}
                className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Details
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export const MyCourses = () => {
  const navigate = useNavigate();

  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchMyCourses = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true);
      else setLoading(true);

      const enrollmentRes = await enrollmentApi.myEnrollments();
      const enrollments = enrollmentRes.data || [];

      const mapped = await Promise.all(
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
              lastAccessed: new Date().toLocaleDateString(),
            };
          } catch {
            return {
              ...normalized,
              videos: [],
              totalVideos: 0,
              completedVideos: 0,
              lastAccessed: new Date().toLocaleDateString(),
            };
          }
        })
      );

      setEnrolledCourses(mapped);

      if (showToast) toast.success("My courses refreshed");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load my courses");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMyCourses();
  }, []);

  const inProgressCourses = useMemo(
    () =>
      enrolledCourses.filter(
        (course) => course.overallProgress > 0 && course.overallProgress < 100
      ),
    [enrolledCourses]
  );

  const completedCourses = useMemo(
    () => enrolledCourses.filter((course) => course.overallProgress === 100),
    [enrolledCourses]
  );

  const notStartedCourses = useMemo(
    () => enrolledCourses.filter((course) => course.overallProgress === 0),
    [enrolledCourses]
  );

  const handleContinueLearning = (courseId) => {
    const course = enrolledCourses.find((c) => String(c.courseId) === String(courseId));
    if (!course) {
      navigate(`/student/courses/${courseId}`);
      return;
    }

    const nextVideo =
      course.videos?.find((v) => !v.completed && Number(v.progress) > 0) ||
      course.videos?.find((v) => !v.completed) ||
      course.videos?.[0];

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
          <div className="h-6 w-40 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-3 h-4 w-72 animate-pulse rounded-lg bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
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
          <div className="h-12 animate-pulse rounded-2xl bg-slate-100" />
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
              My Courses
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage and continue your enrolled learning programs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => fetchMyCourses(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw className={cls("h-4 w-4", refreshing && "animate-spin")} />
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>

            <button
              onClick={() => navigate("/student/courses")}
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <BookOpen className="h-4 w-4" />
              Browse Courses
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          title="Total Enrolled"
          value={enrolledCourses.length}
          icon={BookOpen}
          tone="blue"
        />
        <StatCard
          title="In Progress"
          value={inProgressCourses.length}
          icon={PlayCircle}
          tone="orange"
        />
        <StatCard
          title="Completed"
          value={completedCourses.length}
          icon={Award}
          tone="green"
        />
      </div>

      {/* Custom Tabs */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap gap-2">
          {[
            { key: "all", label: `All (${enrolledCourses.length})` },
            { key: "progress", label: `In Progress (${inProgressCourses.length})` },
            { key: "completed", label: `Completed (${completedCourses.length})` },
            { key: "not-started", label: `Not Started (${notStartedCourses.length})` },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={cls(
                "rounded-2xl px-4 py-2.5 text-sm font-semibold transition",
                activeTab === tab.key
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Content */}
      {activeTab === "all" && (
        <CourseGrid
          courses={enrolledCourses}
          onContinue={handleContinueLearning}
          onView={handleViewCourse}
        />
      )}

      {activeTab === "progress" && (
        <CourseGrid
          courses={inProgressCourses}
          onContinue={handleContinueLearning}
          onView={handleViewCourse}
        />
      )}

      {activeTab === "completed" && (
        <CourseGrid
          courses={completedCourses}
          onContinue={handleContinueLearning}
          onView={handleViewCourse}
        />
      )}

      {activeTab === "not-started" && (
        <CourseGrid
          courses={notStartedCourses}
          onContinue={handleContinueLearning}
          onView={handleViewCourse}
        />
      )}
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, tone = "blue" }) => {
  const tones = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    orange: "bg-orange-50 text-orange-700 border-orange-100",
    green: "bg-emerald-50 text-emerald-700 border-emerald-100",
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-semibold text-slate-900">{value}</h3>
        </div>

        <div
          className={cls(
            "flex h-12 w-12 items-center justify-center rounded-2xl border",
            tones[tone] || tones.blue
          )}
        >
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
};

const [activeTab, setActiveTab] = (() => {
  // placeholder for editor autocomplete only
  return [null, null];
})();

