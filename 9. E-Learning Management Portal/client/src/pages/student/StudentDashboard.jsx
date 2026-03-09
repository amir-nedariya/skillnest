import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";

const StudentDashboard = () => {
  const [stats, setStats] = useState({
    totalCourses: 0,
    completedCourses: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get("/student/dashboard");
        setStats(res.data);
      } catch (err) {
        console.error("Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <p className="p-6">Loading dashboard...</p>;
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">
        Student Dashboard
      </h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white shadow rounded p-6">
          <p className="text-gray-500 text-sm">
            Total Courses
          </p>
          <h2 className="text-3xl font-bold text-blue-600">
            {stats.totalCourses}
          </h2>
        </div>

        <div className="bg-white shadow rounded p-6">
          <p className="text-gray-500 text-sm">
            Completed
          </p>
          <h2 className="text-3xl font-bold text-green-600">
            {stats.completedCourses}
          </h2>
        </div>
      </div>

      {/* Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/student/my-courses"
          className="bg-blue-600 text-white p-6 rounded shadow hover:bg-blue-700"
        >
          <h2 className="text-xl font-semibold">
            My Courses
          </h2>
          <p className="text-sm mt-1">
            View enrolled courses
          </p>
        </Link>

        <Link
          to="/student/certificates"
          className="bg-green-600 text-white p-6 rounded shadow hover:bg-green-700"
        >
          <h2 className="text-xl font-semibold">
            Certificates
          </h2>
          <p className="text-sm mt-1">
            Download your certificates
          </p>
        </Link>
      </div>
    </div>
  );
};

export default StudentDashboard;
