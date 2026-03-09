import React, { useEffect, useMemo, useState } from "react";
import { courseApi } from "../../api/courseApi";
import {
  Plus,
  Edit2,
  Trash2,
  Users,
  Star,
  Clock,
  Search,
  BookOpen,
  RefreshCw,
  X,
} from "lucide-react";
import { toast } from "sonner";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const initialForm = {
  title: "",
  description: "",
  instructor: "",
  duration: "",
  level: "Beginner",
  category: "",
  thumbnail: "",
};

const normalizeCourse = (course) => ({
  ...course,
  id: course?._id || course?.id,
});

export const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const fetchCourses = async (showToast = false) => {
    try {
      setLoading(true);
      const res = await courseApi.getCourses();
      const normalized = (res.data || []).map(normalizeCourse);
      setCourses(normalized);
      if (showToast) toast.success("Courses refreshed");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const filteredCourses = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return courses;

    return courses.filter((course) => {
      return (
        course.title?.toLowerCase().includes(q) ||
        course.description?.toLowerCase().includes(q) ||
        course.instructor?.toLowerCase().includes(q) ||
        course.category?.toLowerCase().includes(q) ||
        course.level?.toLowerCase().includes(q)
      );
    });
  }, [courses, searchTerm]);

  const stats = useMemo(() => {
    const totalCourses = courses.length;
    const beginnerCourses = courses.filter((c) => c.level === "Beginner").length;
    const advancedCourses = courses.filter((c) => c.level === "Advanced").length;

    return { totalCourses, beginnerCourses, advancedCourses };
  }, [courses]);

  const handleOpenCreate = () => {
    setEditingCourse(null);
    setFormData(initialForm);
    setIsDialogOpen(true);
  };

  const handleOpenEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title || "",
      description: course.description || "",
      instructor: course.instructor || "",
      duration: course.duration || "",
      level: course.level || "Beginner",
      category: course.category || "",
      thumbnail: course.thumbnail || "",
    });
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    if (saving) return;
    setIsDialogOpen(false);
    setEditingCourse(null);
    setFormData(initialForm);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const buildPayload = () => {
    return {
      title: formData.title.trim(),
      description: formData.description.trim(),
      instructor: formData.instructor.trim(),
      duration: formData.duration.trim(),
      level: formData.level,
      category: formData.category.trim(),
      thumbnail:
        formData.thumbnail.trim() ||
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
    };
  };

  const validateForm = () => {
    if (!formData.title.trim()) return "Course title is required";
    if (!formData.description.trim()) return "Description is required";
    if (!formData.instructor.trim()) return "Instructor name is required";
    if (!formData.duration.trim()) return "Duration is required";
    if (!formData.category.trim()) return "Category is required";
    return null;
  };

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

      if (editingCourse) {
        await courseApi.updateCourse(editingCourse.id, payload);
        toast.success("Course updated successfully");
      } else {
        await courseApi.createCourse(payload);
        toast.success("Course created successfully");
      }

      handleCloseDialog();
      fetchCourses();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to save course");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (course) => {
    const ok = window.confirm(`Are you sure you want to delete "${course.title}"?`);
    if (!ok) return;

    try {
      await courseApi.deleteCourse(course.id);
      toast.success("Course deleted successfully");
      fetchCourses();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete course");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Manage Courses
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Create, update, search and manage the complete course catalog.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => fetchCourses(true)}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>

            <button
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Add Course
            </button>
          </div>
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
              <p className="text-sm text-slate-500">Beginner Courses</p>
              <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                {stats.beginnerCourses}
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
              <p className="text-sm text-slate-500">Advanced Courses</p>
              <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                {stats.advancedCourses}
              </h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
              <Star className="h-6 w-6" />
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
            placeholder="Search by title, instructor, category or level..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white"
          />
        </div>
      </div>

      {/* Grid */}
      {loading ? (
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
      ) : filteredCourses.length === 0 ? (
        <div className="rounded-[28px] border border-dashed border-slate-300 bg-white p-14 text-center shadow-sm">
          <BookOpen className="mx-auto h-14 w-14 text-slate-300" />
          <h3 className="mt-4 text-lg font-semibold text-slate-900">
            No courses found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Try a different search or create a new course.
          </p>
          <button
            onClick={handleOpenCreate}
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Add Course
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <div
              key={course.id}
              className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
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
                    <h3 className="line-clamp-1 text-lg font-semibold text-slate-900">
                      {course.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {course.description}
                    </p>
                  </div>

                  <span className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                    {course.level}
                  </span>
                </div>

                <div className="space-y-2.5 text-sm text-slate-600">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Instructor</span>
                    <span className="truncate font-medium text-slate-800">
                      {course.instructor}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-slate-500">Category</span>
                    <span className="truncate font-medium text-slate-800">
                      {course.category}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-1 text-slate-500">
                      <Clock className="h-4 w-4" />
                      Duration
                    </span>
                    <span className="font-medium text-slate-800">
                      {course.duration}
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
                  <button
                    onClick={() => handleOpenEdit(course)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Edit2 className="h-4 w-4" />
                    Edit
                  </button>

                  <button
                    onClick={() => handleDelete(course)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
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

      {/* Modal */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  {editingCourse ? "Edit Course" : "Create New Course"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editingCourse
                    ? "Update the course information below."
                    : "Fill course details to add a new course."}
                </p>
              </div>

              <button
                onClick={handleCloseDialog}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="max-h-[calc(90vh-88px)] overflow-y-auto">
              <div className="space-y-5 px-6 py-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Course Title
                  </label>
                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Advanced React Development"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Description
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Write a clear course description..."
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">
                      Instructor
                    </label>
                    <input
                      name="instructor"
                      value={formData.instructor}
                      onChange={handleChange}
                      placeholder="Instructor name"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">
                      Duration
                    </label>
                    <input
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      placeholder="e.g. 8 weeks"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">
                      Level
                    </label>
                    <select
                      name="level"
                      value={formData.level}
                      onChange={handleChange}
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">
                      Category
                    </label>
                    <input
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      placeholder="e.g. Web Development"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Thumbnail URL
                  </label>
                  <input
                    name="thumbnail"
                    value={formData.thumbnail}
                    onChange={handleChange}
                    placeholder="https://example.com/thumbnail.jpg"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                  <p className="text-xs text-slate-500">
                    Leave blank to use a default course image.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-200 px-6 py-5">
                <button
                  type="button"
                  onClick={handleCloseDialog}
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
                      {editingCourse ? "Update Course" : "Create Course"}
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

