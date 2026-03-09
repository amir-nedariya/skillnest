import React, { useEffect, useMemo, useState } from "react";
import { userApi } from "../../api/userApi";
import {
  Search,
  UserPlus,
  Mail,
  BookOpen,
  Users,
  Trash2,
  Edit2,
  RefreshCw,
  GraduationCap,
  X,
} from "lucide-react";
import { toast } from "sonner";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const initialForm = {
  name: "",
  email: "",
  password: "",
  specialization: "",
};

const normalizeTeacher = (teacher) => ({
  ...teacher,
  id: teacher?._id || teacher?.id,
  courses: teacher?.courses ?? teacher?.courseCount ?? 0,
  students: teacher?.students ?? teacher?.studentCount ?? 0,
  specialization: teacher?.specialization || "General",
});

export const ManageTeachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const fetchTeachers = async (showToast = false) => {
    try {
      setLoading(true);
      const res = await userApi.getUsers("teacher");
      const normalized = (res.data || []).map(normalizeTeacher);
      setTeachers(normalized);
      if (showToast) toast.success("Teachers refreshed");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load teachers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const filteredTeachers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return teachers;

    return teachers.filter((teacher) => {
      return (
        teacher.name?.toLowerCase().includes(q) ||
        teacher.email?.toLowerCase().includes(q) ||
        teacher.specialization?.toLowerCase().includes(q)
      );
    });
  }, [teachers, searchTerm]);

  const stats = useMemo(() => {
    const totalTeachers = teachers.length;
    const totalCourses = teachers.reduce(
      (sum, teacher) => sum + Number(teacher.courses || 0),
      0
    );
    const totalStudents = teachers.reduce(
      (sum, teacher) => sum + Number(teacher.students || 0),
      0
    );

    return { totalTeachers, totalCourses, totalStudents };
  }, [teachers]);

  const openCreateDialog = () => {
    setEditingTeacher(null);
    setFormData(initialForm);
    setIsDialogOpen(true);
  };

  const openEditDialog = (teacher) => {
    setEditingTeacher(teacher);
    setFormData({
      name: teacher.name || "",
      email: teacher.email || "",
      password: "",
      specialization: teacher.specialization || "",
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;
    setEditingTeacher(null);
    setFormData(initialForm);
    setIsDialogOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) return "Teacher name is required";
    if (!formData.email.trim()) return "Teacher email is required";
    if (!editingTeacher && !formData.password.trim()) {
      return "Password is required";
    }
    return null;
  };

  const buildPayload = () => {
    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      specialization: formData.specialization.trim() || "General",
    };

    if (formData.password.trim()) {
      payload.password = formData.password.trim();
    }

    return payload;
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

      if (editingTeacher) {
        await userApi.updateUser(editingTeacher.id, {
          ...payload,
          role: "teacher",
        });
        toast.success("Teacher updated successfully");
      } else {
        await userApi.createUser({
          ...payload,
          role: "teacher",
        });
        toast.success("Teacher created successfully");
      }

      closeDialog();
      fetchTeachers();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to save teacher");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (teacher) => {
    const ok = window.confirm(`Delete "${teacher.name}" ?`);
    if (!ok) return;

    try {
      await userApi.deleteUser(teacher.id);
      toast.success("Teacher deleted successfully");
      fetchTeachers();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete teacher");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Manage Teachers
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Add, update and monitor all instructors on the platform.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => fetchTeachers(true)}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>

            <button
              onClick={openCreateDialog}
              className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <UserPlus className="h-4 w-4" />
              Add Teacher
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Teachers</p>
              <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                {stats.totalTeachers}
              </h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <GraduationCap className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Courses</p>
              <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                {stats.totalCourses}
              </h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <BookOpen className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Students Taught</p>
              <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                {stats.totalStudents}
              </h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
              <Users className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Search + Table */}
      <div className="rounded-[28px] border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search teachers by name, email or specialization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="space-y-3 p-5">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-16 animate-pulse rounded-2xl bg-slate-100" />
              ))}
            </div>
          ) : filteredTeachers.length === 0 ? (
            <div className="p-14 text-center">
              <GraduationCap className="mx-auto h-14 w-14 text-slate-300" />
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                No teachers found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try another search or add a new teacher.
              </p>
              <button
                onClick={openCreateDialog}
                className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <UserPlus className="h-4 w-4" />
                Add Teacher
              </button>
            </div>
          ) : (
            <table className="min-w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Teacher
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Email
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Specialization
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Courses
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Students
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredTeachers.map((teacher) => {
                  const isActive = Number(teacher.courses) > 0;
                  return (
                    <tr
                      key={teacher.id}
                      className="border-b border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-sm font-semibold text-blue-700">
                            {teacher.name?.slice(0, 1)?.toUpperCase() || "T"}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {teacher.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              Instructor Account
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-700">
                          <Mail className="h-4 w-4 text-slate-400" />
                          <span>{teacher.email}</span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                          {teacher.specialization || "General"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-slate-800">
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-4 w-4 text-slate-400" />
                          {teacher.courses}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-slate-800">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4 text-slate-400" />
                          {teacher.students}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={cls(
                            "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                            isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          )}
                        >
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEditDialog(teacher)}
                            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 transition hover:bg-slate-50"
                            title="Edit Teacher"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => handleDelete(teacher)}
                            className="inline-flex items-center justify-center rounded-xl border border-red-200 bg-red-50 p-2.5 text-red-700 transition hover:bg-red-100"
                            title="Delete Teacher"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  {editingTeacher ? "Edit Teacher" : "Add New Teacher"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editingTeacher
                    ? "Update teacher information below."
                    : "Create a new teacher account for the platform."}
                </p>
              </div>

              <button
                onClick={closeDialog}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="space-y-5 px-6 py-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Full Name
                  </label>
                  <input
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter teacher name"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Email Address
                  </label>
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="teacher@example.com"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Password {editingTeacher ? "(leave blank to keep current)" : ""}
                  </label>
                  <input
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Specialization
                  </label>
                  <input
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                    placeholder="e.g. Web Development, Data Science"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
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
                      <UserPlus className="h-4 w-4" />
                      {editingTeacher ? "Update Teacher" : "Add Teacher"}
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

