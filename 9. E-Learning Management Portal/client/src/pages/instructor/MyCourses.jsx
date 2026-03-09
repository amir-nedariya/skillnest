import CourseCard from "../../components/instructor/CourseCard";

const MyCourses = () => {
  const courses = [
    {
      _id: "1",
      title: "React Mastery",
      description: "Learn React from scratch",
      lessons: 12,
    },
    {
      _id: "2",
      title: "Node.js API",
      description: "Backend with Node & Express",
      lessons: 8,
    },
  ];

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">My Courses</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {courses.map((course) => (
          <CourseCard key={course._id} course={course} />
        ))}
      </div>
    </div>
  );
};

export default MyCourses;
