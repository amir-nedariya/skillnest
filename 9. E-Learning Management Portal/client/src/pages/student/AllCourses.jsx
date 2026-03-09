import { useEffect, useState } from "react";
import api from "../../api/axios";
import { enrollCourse } from "../../api/student.api";

const AllCourses = () => {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    api.get("/courses?status=approved").then((res) => {
      setCourses(res.data);
    });
  }, []);

  // ✅ enroll function define
  const enroll = async (courseId) => {
    try {
      await enrollCourse(courseId);
      alert("Enrolled successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message || "Enrollment failed"
      );
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl mb-4">Available Courses</h2>

      {courses.map((course) => (
        <div
          key={course._id}
          className="border p-4 mb-3 rounded bg-white shadow"
        >
          <h3 className="font-bold">{course.title}</h3>
          <p className="text-gray-600">
            {course.description}
          </p>

          <button
            onClick={() => enroll(course._id)}
            className="bg-blue-600 text-white px-4 py-2 mt-3 rounded"
          >
            Enroll
          </button>
        </div>
      ))}
    </div>
  );
};

export default AllCourses;
