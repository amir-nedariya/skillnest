import { useEffect, useState } from "react";
import {
  getPendingCourses,
  approveCourse,
  rejectCourse,
} from "../../api/admin.api";

export default function Approvals() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchPendingCourses = async () => {
    setLoading(true);
    try {
      const res = await getPendingCourses();
      setCourses(res.data);
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert("Failed to load courses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingCourses();
  }, []);

  const handleApprove = async (id) => {
    try {
      await approveCourse(id);
      fetchPendingCourses();
    } catch {
      alert("Approve failed");
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectCourse(id);
      fetchPendingCourses();
    } catch {
      alert("Reject failed");
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="p-6">
      <h2 className="text-xl font-semibold mb-4">
        Course Approvals
      </h2>

      {courses.length === 0 && (
        <p className="text-gray-500">
          No pending courses
        </p>
      )}

      {courses.map((c) => (
        <div
          key={c._id}
          className="border p-4 mb-3 rounded bg-white shadow"
        >
          <h3 className="font-semibold">{c.title}</h3>

          <div className="mt-3 flex gap-3">
            <button
              onClick={() => handleApprove(c._id)}
              className="bg-green-600 text-white px-4 py-1 rounded"
            >
              Approve
            </button>

            <button
              onClick={() => handleReject(c._id)}
              className="bg-red-600 text-white px-4 py-1 rounded"
            >
              Reject
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
