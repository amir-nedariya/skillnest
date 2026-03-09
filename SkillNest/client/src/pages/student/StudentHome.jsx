import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { enrollmentApi } from "../../api/enrollmentApi";
import { courseApi } from "../../api/courseApi";
import {
  BookOpen,
  Clock,
  Award,
  PlayCircle,
  TrendingUp,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const StatCard = ({ title, value, icon: Icon, tone = "blue" }) => {
  const tones = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    orange: "bg-orange-50 text-orange-700 border-orange-100",
    green: "bg-emerald-50 text-emerald-700 border-emerald-100",
    purple: "bg-violet-50 text-violet-700 border-violet-100",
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

const normalizeCourse = (course) => ({
  ...course,
  id: course?._id || course?.id,
});

export const StudentHome = () => {
  const navigate = useNavigate();

  const [progress, setProgress] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true);
      else setLoading(true);

      const [progressRes, coursesRes] = await Promise.all([
        enrollmentApi.myProgressSummary(),
        courseApi.getCourses(),
      ]);

      setProgress(progressRes.data);
      setCourses((coursesRes.data || []).map(normalizeCourse));

      if (showToast) toast.success("Dashboard refreshed");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const continueLearningCourses = useMemo(() => {
    return courses.slice(0, 2).map((course, index) => ({
      ...course,
      progress: index === 0 ? 45 : 30,
      currentLesson:
        index === 0 ? "Continue from: CSS Fundamentals" : "Continue from: Components & Props",
    }));
  }, [courses]);

  const stats = useMemo(() => {
    return [
      {
        title: "Enrolled Courses",
        value: progress?.enrolledCourses || 0,
        icon: BookOpen,
        tone: "blue",
      },
      {
        title: "In Progress",
        value: progress?.inProgressCourses || 0,
        icon: PlayCircle,
        tone: "orange",
      },
      {
        title: "Completed",
        value: progress?.completedCourses || 0,
        icon: Award,
        tone: "green",
      },
      {
        title: "Overall Progress",
        value: `${progress?.overallProgress || 0}%`,
        icon: TrendingUp,
        tone: "purple",
      },
    ];
  }, [progress]);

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
              <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
              <div className="mt-4 h-9 w-20 animate-pulse rounded bg-slate-100" />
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
              Welcome back!
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Continue your learning journey and stay on track.
            </p>
          </div>

          <button
            onClick={() => fetchDashboardData(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 self-start rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={cls("h-4 w-4", refreshing && "animate-spin")} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <StatCard key={item.title} {...item} />
        ))}
      </div>

      {/* Overall Progress */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-slate-900">Overall Progress</h2>
          <p className="text-sm text-slate-500">
            Your average learning completion across enrolled courses
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">Completion Rate</span>
            <span className="font-semibold text-slate-900">
              {progress?.overallProgress || 0}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${Math.max(0, Math.min(100, progress?.overallProgress || 0))}%` }}
            />
          </div>

          <p className="text-xs text-slate-500">
            Keep going — consistent learning leads to better results.
          </p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">Recent Activity</h2>
          <p className="text-sm text-slate-500">
            Your latest actions and learning updates
          </p>
        </div>

        {progress?.recentActivity?.length ? (
          <div className="space-y-3">
            {progress.recentActivity.map((activity, index) => (
              <div
                key={index}
                className="flex items-start gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                  <PlayCircle className="h-5 w-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900">
                    {activity.activity}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{activity.course}</p>
                  <p className="mt-1 text-xs text-slate-400">{activity.date}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <Clock className="mx-auto h-12 w-12 text-slate-300" />
            <p className="mt-3 text-sm text-slate-500">
              No recent activity found.
            </p>
          </div>
        )}
      </div>

      {/* Continue Learning */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Continue Learning
            </h2>
            <p className="text-sm text-slate-500">
              Jump back into your recent or recommended courses
            </p>
          </div>

          <button
            onClick={() => navigate("/student/progress")}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            View All Progress
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {continueLearningCourses.length ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {continueLearningCourses.map((course) => (
              <div
                key={course.id}
                onClick={() => navigate(`/student/courses/${course.id}`)}
                className="cursor-pointer overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <img
                  src={
                    course.thumbnail ||
                    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800"
                  }
                  alt={course.title}
                  className="h-40 w-full object-cover"
                />

                <div className="p-5">
                  <h3 className="line-clamp-1 text-base font-semibold text-slate-900">
                    {course.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">{course.currentLesson}</p>

                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Course Progress</span>
                      <span>{course.progress}%</span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{
                          width: `${Math.max(0, Math.min(100, course.progress || 0))}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-slate-300" />
            <h3 className="mt-4 text-lg font-semibold text-slate-900">
              No courses available yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Browse courses and start learning today.
            </p>
            <button
              onClick={() => navigate("/student/courses")}
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Browse Courses
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

