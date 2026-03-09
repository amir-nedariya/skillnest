import { useState } from "react";
import { createCourse } from "../../api/instructor.api";

const CreateCourse = () => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await createCourse(form);
    alert("Course created successfully!");
    setForm({ title: "", description: "", price: "" });
  };

  return (
    <div className="p-6 max-w-xl">
      <h2 className="text-xl font-bold mb-4">Create Course</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          name="title"
          placeholder="Course Title"
          value={form.title}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        <textarea
          name="description"
          placeholder="Course Description"
          value={form.description}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        <input
          type="number"
          name="price"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />

        <button className="bg-green-600 text-white px-4 py-2 rounded">
          Create Course
        </button>
      </form>
    </div>
  );
};

export default CreateCourse;
