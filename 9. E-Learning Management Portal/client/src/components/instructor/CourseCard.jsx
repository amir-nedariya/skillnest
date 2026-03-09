const CourseCard = ({ course }) => {
  return (
    <div className="border rounded p-4 shadow bg-white">
      <h3 className="text-lg font-semibold">{course.title}</h3>
      <p className="text-gray-600">{course.description}</p>
      <p className="text-sm mt-2">Lessons: {course.lessons}</p>
    </div>
  );
};

export default CourseCard;
