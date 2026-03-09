import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-gray-900 text-white px-6 py-3 flex justify-between items-center">
      {/* Logo */}
      <Link to="/" className="text-xl font-bold text-blue-400">
        E-Learning
      </Link>

      {/* Links */}
      <div className="flex items-center gap-4">
        {!user && (
          <>
            <Link to="/login" className="hover:text-blue-400">
              Login
            </Link>
            <Link to="/register" className="hover:text-blue-400">
              Register
            </Link>
          </>
        )}

        {user && (
          <>
            {/* Role based dashboard */}
            {user.role === "admin" && (
              <Link to="/admin" className="hover:text-blue-400">
                Admin
              </Link>
            )}

            {user.role === "instructor" && (
              <Link to="/instructor" className="hover:text-blue-400">
                Instructor
              </Link>
            )}

            {user.role === "student" && (
              <Link to="/student" className="hover:text-blue-400">
                Student
              </Link>
            )}

            <button
              onClick={handleLogout}
              className="bg-red-500 px-3 py-1 rounded hover:bg-red-600"
            >
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
