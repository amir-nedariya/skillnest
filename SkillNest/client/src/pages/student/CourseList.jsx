import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { courseApi } from "../../api/courseApi";
import { enrollmentApi } from "../../api/enrollmentApi";
import {
  Users,
  Star,
  Clock,
  BookOpen,
  Search,
  RefreshCw,
  Filter,
} from "lucide-react";
import { toast } from "sonner";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const normalizeCourse = (course) => ({
  ...course,
  id: course?._id || course?.id,
});

export const CourseList = () => {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [enrolledIds, setEnrolledIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedLevel, setSelectedLevel] = useState("All");

  const fetchCourses = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true);
      else setLoading(true);

      const [coursesRes, enrolledRes] = await Promise.all([
        courseApi.getCourses(),
        enrollmentApi.myEnrollments().catch(() => ({ data: [] })),
      ]);

      const normalizedCourses = (coursesRes.data || []).map(normalizeCourse);
      setCourses(normalizedCourses);

      const ids = (enrolledRes.data || []).map((item) => {
        const courseId =
          item?.course?._id || item?.course?.id || item?.course || item?.courseId;
        return String(courseId);
      });

      setEnrolledIds(ids);

      if (showToast) toast.success("Courses refreshed");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load courses");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const filteredCourses = useMemo(() => {
    let data = [...courses];

    const q = searchTerm.trim().toLowerCase();
    if (q) {
      data = data.filter((course) => {
        return (
          course.title?.toLowerCase().includes(q) ||
          course.description?.toLowerCase().includes(q) ||
          course.instructor?.toLowerCase().includes(q) ||
          course.category?.toLowerCase().includes(q)
        );
      });
    }

    if (selectedLevel !== "All") {
      data = data.filter((course) => course.level === selectedLevel);
    }

    return data;
  }, [courses, searchTerm, selectedLevel]);

  const stats = useMemo(() => {
    return {
      totalCourses: courses.length,
      enrolledCourses: enrolledIds.length,
      categories: [...new Set(courses.map((c) => c.category).filter(Boolean))].length,
    };
  }, [courses, enrolledIds]);

  const handleViewCourse = (courseId) => {
    navigate(`/student/courses/${courseId}`);
  };

  const isEnrolled = (courseId) => enrolledIds.includes(String(courseId));

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="h-6 w-40 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-3 h-4 w-80 animate-pulse rounded-lg bg-slate-100" />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="mt-4 h-9 w-20 animate-pulse rounded bg-slate-100" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm"
            >
              <div className="h-48 animate-pulse bg-slate-100" />
              <div className="space-y-4 p-5">
                <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
                <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-4 w-5/6 animate-pulse rounded bg-slate-100" />
                <div className="h-10 animate-pulse rounded-2xl bg-slate-100" />
              </div>
            </div>
          ))}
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
              All Courses
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Explore courses and enroll to grow your skills.
            </p>
          </div>

          <button
            onClick={() => fetchCourses(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 self-start rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={cls("h-4 w-4", refreshing && "animate-spin")} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Courses</p>
              <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                {stats.totalCourses}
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
              <p className="text-sm text-slate-500">My Enrollments</p>
              <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                {stats.enrolledCourses}
              </h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Categories</p>
              <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                {stats.categories}
              </h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
              <Filter className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search courses, instructor, category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {["All", "Beginner", "Intermediate", "Advanced"].map((level) => (
              <button
                key={level}
                onClick={() => setSelectedLevel(level)}
                className={cls(
                  "rounded-2xl px-4 py-2.5 text-sm font-semibold transition",
                  selectedLevel === level
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                )}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Course Grid */}
      {filteredCourses.length === 0 ? (
        <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-14 text-center shadow-sm">
          <BookOpen className="mx-auto h-14 w-14 text-slate-300" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            No courses found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Try a different search or filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div
                onClick={() => handleViewCourse(course.id)}
                className="cursor-pointer"
              >
                <img
                  src={
                    course.thumbnail ||
                    "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800"
                  }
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

                    <span className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                      {course.level}
                    </span>
                  </div>

                  <p className="line-clamp-2 text-sm text-slate-500">
                    {course.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-1 text-slate-500">
                      <BookOpen className="h-4 w-4" />
                      <span>{course.lectures || 0} lectures</span>
                    </div>

                    <div className="flex items-center gap-1 text-slate-500">
                      <Clock className="h-4 w-4" />
                      <span>{course.duration || "-"}</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
                    <div className="flex items-center gap-1 text-slate-500">
                      <Users className="h-4 w-4" />
                      <span>{course.enrolledStudents || 0} students</span>
                    </div>

                    <div className="flex items-center gap-1 text-amber-600">
                      <Star className="h-4 w-4 fill-current" />
                      <span>{course.rating || 4.5}</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm text-slate-700">
                      <span className="font-semibold">Instructor:</span>{" "}
                      {course.instructor}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-5 pb-5">
                <button
                  onClick={() => handleViewCourse(course.id)}
                  className={cls(
                    "w-full rounded-2xl px-4 py-3 text-sm font-semibold transition",
                    isEnrolled(course.id)
                      ? "border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : "bg-blue-600 text-white hover:bg-blue-700"
                  )}
                >
                  {isEnrolled(course.id) ? "Continue Course" : "View Course"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

