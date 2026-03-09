import { useState } from "react";

const AddLesson = () => {
  const [lesson, setLesson] = useState({
    title: "",
    description: "",
    videoUrl: "",
    duration: ""
  });

  const handleChange = (e) => {
    setLesson({ ...lesson, [e.target.name]: e.target.value });
  };

  const submit = (e) => {
    e.preventDefault();

    if (!lesson.title || !lesson.videoUrl) {
      alert("Lesson title & video URL required");
      return;
    }

    console.log("Lesson Data:", lesson);
    alert("Lesson Added Successfully");

    setLesson({
      title: "",
      description: "",
      videoUrl: "",
      duration: ""
    });
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h2 className="text-2xl font-bold mb-4">Add New Lesson</h2>

      <form onSubmit={submit}>
        <input
          name="title"
          value={lesson.title}
          onChange={handleChange}
          className="border p-2 w-full mb-3"
          placeholder="Lesson Title"
        />

        <textarea
          name="description"
          value={lesson.description}
          onChange={handleChange}
          className="border p-2 w-full mb-3"
          placeholder="Lesson Description"
          rows="3"
        />

        <input
          name="videoUrl"
          value={lesson.videoUrl}
          onChange={handleChange}
          className="border p-2 w-full mb-3"
          placeholder="Video URL (YouTube / Cloudinary)"
        />

        <input
          name="duration"
          value={lesson.duration}
          onChange={handleChange}
          className="border p-2 w-full mb-4"
          placeholder="Duration (e.g. 10 min)"
        />

        <button
          type="submit"
          className="bg-blue-600 text-white w-full py-2 rounded"
        >
          Add Lesson
        </button>
      </form>
    </div>
  );
};

export default AddLesson;
