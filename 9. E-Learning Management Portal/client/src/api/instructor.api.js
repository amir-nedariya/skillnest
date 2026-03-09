import axios from "./axios";

export const getMyCourses = () => axios.get("/instructor/courses");
export const createCourse = (data) =>
  axios.post("/instructor/course", data);
export const addLesson = (data) =>
  axios.post("/instructor/lesson", data);
