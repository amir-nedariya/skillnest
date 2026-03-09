import React, { useEffect, useMemo, useState } from "react";
import { userApi } from "../../api/userApi";
import {
  Search,
  UserPlus,
  Mail,
  GraduationCap,
  TrendingUp,
  Trash2,
  Edit2,
  Eye,
  RefreshCw,
  X,
  Users,
} from "lucide-react";
import { toast } from "sonner";

const cls = (...classes) => classes.filter(Boolean).join(" ");

const initialForm = {
  name: "",
  email: "",
  password: "",
};

const normalizeStudent = (student) => ({
  ...student,
  id: student?._id || student?.id,
  enrolledCourses: student?.enrolledCourses ?? student?.enrolledCourseCount ?? 0,
  completionRate: student?.completionRate ?? 0,
});

export const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);

  const [formData, setFormData] = useState(initialForm);

  const fetchStudents = async (showToast = false) => {
    try {
      setLoading(true);
      const res = await userApi.getUsers("student");
      const normalized = (res.data || []).map(normalizeStudent);
      setStudents(normalized);
      if (showToast) toast.success("Students refreshed");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to load students");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return students;

    return students.filter((student) => {
      return (
        student.name?.toLowerCase().includes(q) ||
        student.email?.toLowerCase().includes(q)
      );
    });
  }, [students, searchTerm]);

  const stats = useMemo(() => {
    const totalStudents = students.length;
    const activeStudents = students.filter(
      (student) => Number(student.enrolledCourses) > 0
    ).length;

    const avgCompletion =
      totalStudents > 0
        ? Math.round(
            students.reduce(
              (sum, student) => sum + Number(student.completionRate || 0),
              0
            ) / totalStudents
          )
        : 0;

    return { totalStudents, activeStudents, avgCompletion };
  }, [students]);

  const openCreateDialog = () => {
    setEditingStudent(null);
    setFormData(initialForm);
    setIsDialogOpen(true);
  };

  const openEditDialog = (student) => {
    setEditingStudent(student);
    setFormData({
      name: student.name || "",
      email: student.email || "",
      password: "",
    });
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    if (saving) return;
    setEditingStudent(null);
    setFormData(initialForm);
    setIsDialogOpen(false);
  };

  const openDetailsDialog = (student) => {
    setSelectedStudent(student);
    setIsDetailsDialogOpen(true);
  };

  const closeDetailsDialog = () => {
    setSelectedStudent(null);
    setIsDetailsDialogOpen(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) return "Student name is required";
    if (!formData.email.trim()) return "Student email is required";
    if (!editingStudent && !formData.password.trim()) {
      return "Password is required";
    }
    return null;
  };

  const buildPayload = () => {
    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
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

      if (editingStudent) {
        await userApi.updateUser(editingStudent.id, {
          ...payload,
          role: "student",
        });
        toast.success("Student updated successfully");
      } else {
        await userApi.createUser({
          ...payload,
          role: "student",
        });
        toast.success("Student created successfully");
      }

      closeDialog();
      fetchStudents();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to save student");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (student) => {
    const ok = window.confirm(`Delete "${student.name}" ?`);
    if (!ok) return;

    try {
      await userApi.deleteUser(student.id);
      toast.success("Student deleted successfully");
      fetchStudents();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to delete student");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
              Manage Students
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Add, update, search and monitor all registered students.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => fetchStudents(true)}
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
              Add Student
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Students</p>
              <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                {stats.totalStudents}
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
              <p className="text-sm text-slate-500">Active Students</p>
              <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                {stats.activeStudents}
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
              <p className="text-sm text-slate-500">Avg Completion</p>
              <h3 className="mt-2 text-3xl font-semibold text-slate-900">
                {stats.avgCompletion}%
              </h3>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">
              <TrendingUp className="h-6 w-6" />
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
              placeholder="Search students by name or email..."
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
          ) : filteredStudents.length === 0 ? (
            <div className="p-14 text-center">
              <GraduationCap className="mx-auto h-14 w-14 text-slate-300" />
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                No students found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try another search or add a new student.
              </p>
              <button
                onClick={openCreateDialog}
                className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <UserPlus className="h-4 w-4" />
                Add Student
              </button>
            </div>
          ) : (
            <table className="min-w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Student
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Email
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Enrolled Courses
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Completion Rate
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
                {filteredStudents.map((student) => {
                  const isActive = Number(student.enrolledCourses) > 0;
                  return (
                    <tr
                      key={student.id}
                      className="border-b border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-sm font-semibold text-blue-700">
                            {student.name?.slice(0, 1)?.toUpperCase() || "S"}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {student.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              Student Account
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-700">
                          <Mail className="h-4 w-4 text-slate-400" />
                          <span>{student.email}</span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm font-medium text-slate-800">
                        {student.enrolledCourses}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-2.5 w-28 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className="h-full rounded-full bg-blue-600"
                              style={{
                                width: `${Math.max(
                                  0,
                                  Math.min(100, Number(student.completionRate || 0))
                                )}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm font-medium text-slate-700">
                            {student.completionRate}%
                          </span>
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
                            onClick={() => openDetailsDialog(student)}
                            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 transition hover:bg-slate-50"
                            title="View Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => openEditDialog(student)}
                            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 transition hover:bg-slate-50"
                            title="Edit Student"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>

                          <button
                            onClick={() => handleDelete(student)}
                            className="inline-flex items-center justify-center rounded-xl border border-red-200 bg-red-50 p-2.5 text-red-700 transition hover:bg-red-100"
                            title="Delete Student"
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
                  {editingStudent ? "Edit Student" : "Add New Student"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {editingStudent
                    ? "Update student information below."
                    : "Create a new student account for the platform."}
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
                    placeholder="Enter student name"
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
                    placeholder="student@example.com"
                    className="h-12 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 text-sm outline-none transition focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">
                    Password{" "}
                    {editingStudent ? "(leave blank to keep current)" : ""}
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
                      {editingStudent ? "Update Student" : "Add Student"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Details Modal */}
      {isDetailsDialogOpen && selectedStudent && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">
                  Student Details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  View the selected student profile summary.
                </p>
              </div>

              <button
                onClick={closeDetailsDialog}
                className="rounded-xl p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 px-6 py-6">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-50 text-xl font-semibold text-blue-700">
                  {selectedStudent.name?.slice(0, 1)?.toUpperCase() || "S"}
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-slate-900">
                    {selectedStudent.name}
                  </h3>
                  <p className="text-sm text-slate-500">{selectedStudent.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Enrolled Courses
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">
                    {selectedStudent.enrolledCourses}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Completion Rate
                  </p>

                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-600"
                        style={{
                          width: `${Math.max(
                            0,
                            Math.min(100, Number(selectedStudent.completionRate || 0))
                          )}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-slate-800">
                      {selectedStudent.completionRate}%
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </p>
                  <p className="mt-2">
                    <span
                      className={cls(
                        "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                        Number(selectedStudent.enrolledCourses) > 0
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      )}
                    >
                      {Number(selectedStudent.enrolledCourses) > 0
                        ? "Active Student"
                        : "Inactive Student"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200 px-6 py-5 text-right">
              <button
                onClick={closeDetailsDialog}
                className="rounded-2xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

