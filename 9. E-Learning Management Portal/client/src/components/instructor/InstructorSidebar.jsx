import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  Video,
  LogOut
} from "lucide-react";

const InstructorSidebar = () => {
  return (
    <aside className="w-64 min-h-screen bg-gray-900 text-white p-4">
      {/* Logo */}
      <h1 className="text-xl font-bold mb-6 text-center">
        Instructor Panel
      </h1>

      {/* Navigation */}
      <nav className="flex flex-col gap-2">
        <NavLink
          to="/instructor"
          end
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded ${
              isActive ? "bg-gray-700" : "hover:bg-gray-800"
            }`
          }
        >
          <LayoutDashboard size={18} />
          Dashboard
        </NavLink>

        <NavLink
          to="/instructor/courses"
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded ${
              isActive ? "bg-gray-700" : "hover:bg-gray-800"
            }`
          }
        >
          <BookOpen size={18} />
          My Courses
        </NavLink>

        <NavLink
          to="/instructor/create-course"
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded ${
              isActive ? "bg-gray-700" : "hover:bg-gray-800"
            }`
          }
        >
          <PlusCircle size={18} />
          Create Course
        </NavLink>

        <NavLink
          to="/instructor/add-lesson"
          className={({ isActive }) =>
            `flex items-center gap-2 px-3 py-2 rounded ${
              isActive ? "bg-gray-700" : "hover:bg-gray-800"
            }`
          }
        >
          <Video size={18} />
          Add Lesson
        </NavLink>
      </nav>

      {/* Logout */}
      <div className="mt-auto pt-6">
        <button className="flex items-center gap-2 text-red-400 hover:text-red-500">
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default InstructorSidebar;
