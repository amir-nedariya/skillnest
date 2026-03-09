import { generateCertificate } from "../../api/certificate.api";

const MyCourses = ({ courses }) => {
  const handleGenerate = async (courseId) => {
    try {
      await generateCertificate(courseId);
      alert("Certificate generated!");
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  return (
    <div>
      {courses.map(course => (
        <div key={course._id}>
          <h4>{course.title}</h4>

          {course.progress === 100 && (
            <button onClick={() => handleGenerate(course._id)}>
              Generate Certificate
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default MyCourses;
