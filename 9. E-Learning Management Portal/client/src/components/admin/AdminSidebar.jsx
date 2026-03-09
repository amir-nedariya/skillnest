import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Users,
  BookOpen,
  CheckCircle,
  LogOut,
  Shield
} from "lucide-react";

const AdminSidebar = () => {
  const { logout } = useAuth();

  const linkClass =
    "flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all hover:bg-blue-600 hover:text-white";

  return (
    <div className="w-72 min-h-screen bg-gray-900 text-white p-5 shadow-xl">

      {/* Header */}
      <div className="flex items-center justify-center gap-2 mb-8">
        <Shield className="text-blue-500" />
        <h2 className="text-2xl font-bold tracking-wide">
          Admin Panel
        </h2>
      </div>

      {/* Navigation */}
      <nav className="space-y-2">

        <NavLink
          to="/admin"
          end
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-blue-600 shadow-md scale-[1.02]" : ""}`
          }
        >
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>

        <NavLink
          to="/admin/users"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-blue-600 shadow-md scale-[1.02]" : ""}`
          }
        >
          <Users size={18} />
          Users
        </NavLink>

        <NavLink
          to="/admin/courses"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-blue-600 shadow-md scale-[1.02]" : ""}`
          }
        >
          <BookOpen size={18} />
          Courses
        </NavLink>

        <NavLink
          to="/admin/approvals"
          className={({ isActive }) =>
            `${linkClass} ${isActive ? "bg-blue-600 shadow-md scale-[1.02]" : ""}`
          }
        >
          <CheckCircle size={18} />
          Approvals
        </NavLink>

        {/* Logout */}
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg bg-red-600 hover:bg-red-700 transition-all mt-8 font-semibold"
        >
          <LogOut size={18} />
          Logout
        </button>

      </nav>
    </div>
  );
};

export default AdminSidebar;