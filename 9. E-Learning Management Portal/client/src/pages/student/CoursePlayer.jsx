import { useParams } from "react-router-dom";
import { saveProgress } from "../../api/student.api";

export default function CoursePlayer() {
  const { courseId } = useParams();

  const markComplete = async () => {
    await saveProgress({ courseId, progress: 100 });
    alert("Course completed!");
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Course Player</h2>

      {/* Video placeholder */}
      <video
        controls
        className="w-full rounded shadow mb-4"
        src="https://www.w3schools.com/html/mov_bbb.mp4"
      />

      <button
        onClick={markComplete}
        className="bg-green-600 text-white px-4 py-2 rounded"
      >
        Mark as Complete
      </button>
    </div>
  );
}
