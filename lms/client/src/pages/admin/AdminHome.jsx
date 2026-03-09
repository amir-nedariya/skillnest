import React, { useEffect, useMemo, useState } from "react";
import { analyticsApi } from "../../api/analyticsApi";
import {
  Users,
  BookOpen,
  GraduationCap,
  DollarSign,
  TrendingUp,
  Award,
  Activity,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const StatCard = ({ title, value, icon: Icon, tone, trend }) => {
  const tones = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    green: "bg-emerald-50 text-emerald-700 border-emerald-100",
    purple: "bg-violet-50 text-violet-700 border-violet-100",
    orange: "bg-orange-50 text-orange-700 border-orange-100",
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h3 className="mt-2 text-3xl font-semibold text-slate-900">{value}</h3>

          {trend ? (
            <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
              <TrendingUp className="h-3.5 w-3.5" />
              {trend}
            </div>
          ) : null}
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

export const AdminHome = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchAnalytics = async (showRefresh = false) => {
    try {
      setError("");
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      const res = await analyticsApi.getAnalytics();
      setAnalytics(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to load analytics");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const stats = useMemo(() => {
    if (!analytics) return [];
    return [
      {
        title: "Total Students",
        value: analytics.totalStudents || 0,
        icon: Users,
        tone: "blue",
        trend: `+${analytics.studentGrowth || 0}% this month`,
      },
      {
        title: "Total Courses",
        value: analytics.totalCourses || 0,
        icon: BookOpen,
        tone: "green",
        trend: "+12% active catalog",
      },
      {
        title: "Total Teachers",
        value: analytics.totalTeachers || 0,
        icon: GraduationCap,
        tone: "purple",
        trend: "+8% onboarded",
      },
      {
        title: "Total Revenue",
        value: `₹${Number(analytics.totalRevenue || 0).toLocaleString("en-IN")}`,
        icon: DollarSign,
        tone: "orange",
        trend: "+23% growth",
      },
    ];
  }, [analytics]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-6 w-52 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-3 h-4 w-80 animate-pulse rounded-lg bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
              <div className="mt-4 h-9 w-24 animate-pulse rounded bg-slate-100" />
              <div className="mt-5 h-6 w-32 animate-pulse rounded-full bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
            <div className="mt-6 h-[320px] animate-pulse rounded-2xl bg-slate-100" />
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="h-5 w-36 animate-pulse rounded bg-slate-200" />
            <div className="mt-6 space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700 shadow-sm">
        <h3 className="text-lg font-semibold">Unable to load dashboard</h3>
        <p className="mt-2 text-sm">{error}</p>
        <button
          onClick={() => fetchAnalytics()}
          className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Dashboard Overview
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Welcome back. Here’s what’s happening on your learning platform.
            </p>
          </div>

          <button
            onClick={() => fetchAnalytics(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 self-start rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={cls("h-4 w-4", refreshing && "animate-spin")} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <StatCard key={item.title} {...item} />
        ))}
      </div>

      {/* Chart + metrics */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2 rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Enrollment Trend
              </h2>
              <p className="text-sm text-slate-500">
                Student enrollments across recent months
              </p>
            </div>

            <div className="rounded-2xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-500">
              Live analytics snapshot
            </div>
          </div>

          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics?.enrollmentTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="enrollments"
                  stroke="#2563eb"
                  strokeWidth={3}
                  dot={{ fill: "#2563eb", r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Enrollments"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-slate-900">
              Platform Metrics
            </h2>
            <p className="text-sm text-slate-500">
              Quick insight into engagement and outcomes
            </p>
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-blue-100 bg-blue-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Completion Rate</p>
                  <h3 className="text-xl font-semibold text-slate-900">
                    {analytics?.courseCompletionRate || 0}%
                  </h3>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-amber-100 bg-amber-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-amber-600 shadow-sm">
                  <Award className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Average Rating</p>
                  <h3 className="text-xl font-semibold text-slate-900">
                    {analytics?.avgRating || 0} / 5.0
                  </h3>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-emerald-100 bg-emerald-50 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm">
                  <Activity className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Active Students</p>
                  <h3 className="text-xl font-semibold text-slate-900">
                    {Math.floor((analytics?.totalStudents || 0) * 0.75)}
                  </h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Popular courses */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-slate-900">Popular Courses</h2>
          <p className="text-sm text-slate-500">
            Best performing courses based on engagement
          </p>
        </div>

        {analytics?.popularCourses?.length ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            {analytics.popularCourses.map((course) => (
              <div
                key={course.id || course._id}
                className="overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="h-40 w-full object-cover"
                />

                <div className="p-4">
                  <h3 className="line-clamp-1 text-base font-semibold text-slate-900">
                    {course.title}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-sm text-slate-500">
                    {course.instructor}
                  </p>

                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-slate-500">
                      {course.enrolledStudents} students
                    </span>
                    <span className="font-medium text-amber-600">
                      ★ {course.rating}
                    </span>
                  </div>

                  <div className="mt-3 rounded-2xl bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600">
                    {course.lectures} lectures
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 p-10 text-center text-slate-500">
            No popular courses available yet.
          </div>
        )}
      </div>
    </div>
  );
};

