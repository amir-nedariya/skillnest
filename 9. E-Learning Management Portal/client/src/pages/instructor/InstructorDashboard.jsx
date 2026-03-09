import { Link } from "react-router-dom";

const InstructorDashboard = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Instructor Dashboard</h1>

      <div className="grid md:grid-cols-3 gap-6">
        <Link
          to="/instructor/courses"
          className="bg-blue-600 text-white p-6 rounded-xl shadow hover:bg-blue-700"
        >
          <h2 className="text-lg font-semibold">My Courses</h2>
          <p className="text-sm mt-2">Manage your courses</p>
        </Link>

        <Link
          to="/instructor/courses/create"
          className="bg-green-600 text-white p-6 rounded-xl shadow hover:bg-green-700"
        >
          <h2 className="text-lg font-semibold">Create Course</h2>
          <p className="text-sm mt-2">Add a new course</p>
        </Link>

        <Link
          to="/instructor/courses/add-lesson"
          className="bg-purple-600 text-white p-6 rounded-xl shadow hover:bg-purple-700"
        >
          <h2 className="text-lg font-semibold">Add Lesson</h2>
          <p className="text-sm mt-2">Upload lessons</p>
        </Link>
      </div>
    </div>
  );
};

export default InstructorDashboard;
