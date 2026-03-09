import { NavLink } from "react-router-dom";

const StudentSidebar = () => {
  const linkClass = ({ isActive }) =>
    `block px-4 py-2 rounded ${
      isActive ? "bg-green-600 text-white" : "text-gray-700 hover:bg-gray-200"
    }`;

  return (
    <div className="w-64 bg-white shadow p-4">
      <h2 className="text-xl font-bold mb-6 text-green-600">
        Student Panel
      </h2>

      <nav className="space-y-2">
        <NavLink to="/student" end className={linkClass}>
          Dashboard
        </NavLink>

        <NavLink to="/student/my-courses" className={linkClass}>
          My Courses
        </NavLink>

        <NavLink to="/student/certificates" className={linkClass}>
          Certificates
        </NavLink>

        <NavLink to="/student/profile" className={linkClass}>
          Profile
        </NavLink>
      </nav>
    </div>
  );
};

export default StudentSidebar;
