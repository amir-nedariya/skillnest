import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getAdminDashboard } from "../../api/admin.api";
import {
  Users,
  BookOpen,
  Clock,
  ArrowRight,
  LayoutDashboard
} from "lucide-react";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCourses: 0,
    pendingCourses: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await getAdminDashboard();
        setStats(res.data);
      } catch (err) {
        console.error(err);
        alert("Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading)
    return (
      <div className="text-center py-20 text-gray-600 animate-pulse">
        Loading dashboard...
      </div>
    );

  return (
    <div className="space-y-10">

      {/* Header */}
      <div className="flex items-center gap-3">
        <LayoutDashboard className="text-blue-600" />
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Admin Dashboard
          </h1>
          <p className="text-gray-600">
            Manage users, courses and approvals easily
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Users */}
        <div className="bg-white rounded-xl shadow hover:shadow-lg transition p-6 border">
          <div className="flex justify-between items-center mb-3">
            <Users className="text-blue-600" />
            <span className="text-xs text-gray-400">Total</span>
          </div>

          <h3 className="text-gray-500 text-sm">Total Users</h3>
          <p className="text-3xl font-bold text-blue-600 mt-1">
            {stats.totalUsers}
          </p>

          <Link
            to="/admin/users"
            className="text-sm text-blue-600 mt-3 inline-flex items-center gap-1 hover:underline"
          >
            View users <ArrowRight size={14} />
          </Link>
        </div>

        {/* Courses */}
        <div className="bg-white rounded-xl shadow hover:shadow-lg transition p-6 border">
          <div className="flex justify-between items-center mb-3">
            <BookOpen className="text-green-600" />
            <span className="text-xs text-gray-400">Total</span>
          </div>

          <h3 className="text-gray-500 text-sm">Total Courses</h3>
          <p className="text-3xl font-bold text-green-600 mt-1">
            {stats.totalCourses}
          </p>

          <Link
            to="/admin/courses"
            className="text-sm text-green-600 mt-3 inline-flex items-center gap-1 hover:underline"
          >
            View courses <ArrowRight size={14} />
          </Link>
        </div>

        {/* Pending */}
        <div className="bg-white rounded-xl shadow hover:shadow-lg transition p-6 border">
          <div className="flex justify-between items-center mb-3">
            <Clock className="text-red-600" />
            <span className="text-xs text-gray-400">Pending</span>
          </div>

          <h3 className="text-gray-500 text-sm">Pending Approvals</h3>
          <p className="text-3xl font-bold text-red-600 mt-1">
            {stats.pendingCourses}
          </p>

          <Link
            to="/admin/approvals"
            className="text-sm text-red-600 mt-3 inline-flex items-center gap-1 hover:underline"
          >
            Review now <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          Quick Actions
        </h2>

        <div className="flex flex-wrap gap-4">
          <Link
            to="/admin/users"
            className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition shadow"
          >
            <Users size={18} />
            Manage Users
          </Link>

          <Link
            to="/admin/courses"
            className="flex items-center gap-2 bg-green-600 text-white px-5 py-2.5 rounded-lg hover:bg-green-700 transition shadow"
          >
            <BookOpen size={18} />
            Manage Courses
          </Link>

          <Link
            to="/admin/approvals"
            className="flex items-center gap-2 bg-red-600 text-white px-5 py-2.5 rounded-lg hover:bg-red-700 transition shadow"
          >
            <Clock size={18} />
            Course Approvals
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;