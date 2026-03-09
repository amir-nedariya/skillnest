import { useState } from "react";
import { createCourse } from "../../api/instructor.api";

const CreateCourse = () => {
  const [course, setCourse] = useState({
    title: "",
    description: "",
    price: "",
    category: ""
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setCourse({ ...course, [e.target.name]: e.target.value });
  };

  const submit = async () => {
    if (!course.title || !course.description) {
      alert("Title & Description required");
      return;
    }

    try {
      setLoading(true);
      await createCourse(course);
      alert("Course Created Successfully");

      setCourse({
        title: "",
        description: "",
        price: "",
        category: ""
      });
    } catch (err) {
      alert("Failed to create course");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-5">Create New Course</h2>

      <input
        name="title"
        value={course.title}
        className="border p-2 w-full mb-3"
        placeholder="Course Title"
        onChange={handleChange}
      />

      <textarea
        name="description"
        value={course.description}
        className="border p-2 w-full mb-3"
        placeholder="Course Description"
        rows="4"
        onChange={handleChange}
      />

      <input
        name="price"
        value={course.price}
        className="border p-2 w-full mb-3"
        placeholder="Price (₹)"
        onChange={handleChange}
      />

      <input
        name="category"
        value={course.category}
        className="border p-2 w-full mb-4"
        placeholder="Category (Web, AI, etc)"
        onChange={handleChange}
      />

      <button
        disabled={loading}
        onClick={submit}
        className="bg-green-600 text-white w-full py-2 rounded"
      >
        {loading ? "Creating..." : "Create Course"}
      </button>
    </div>
  );
};

export default CreateCourse;
