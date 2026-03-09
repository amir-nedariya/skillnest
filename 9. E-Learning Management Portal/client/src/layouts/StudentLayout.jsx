import { NavLink, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Award,
  User,
  Library
} from "lucide-react";

const StudentLayout = () => {
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2 rounded
     ${isActive ? "bg-blue-600 text-white" : "text-gray-700 hover:bg-gray-100"}`;

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md">
        <h2 className="text-xl font-bold p-5 border-b">
          🎓 Student Panel
        </h2>

        <nav className="mt-4 space-y-1">
          <NavLink to="/student" className={linkClass}>
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          {/* 🔥 NEW */}
          <NavLink to="/student/all-courses" className={linkClass}>
            <Library size={18} />
            All Courses
          </NavLink>

          <NavLink to="/student/courses" className={linkClass}>
            <BookOpen size={18} />
            My Courses
          </NavLink>

          <NavLink to="/student/certificates" className={linkClass}>
            <Award size={18} />
            Certificates
          </NavLink>

          <NavLink to="/student/profile" className={linkClass}>
            <User size={18} />
            Profile
          </NavLink>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default StudentLayout;
