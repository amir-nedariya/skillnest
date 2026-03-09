import axios from "./axios";

export const courseApi = {
  getCourses: () => axios.get("/courses"),
  getCourseById: (id) => axios.get(`/courses/${id}`),
  createCourse: (data) => axios.post("/courses", data),
  updateCourse: (id, data) => axios.put(`/courses/${id}`, data),
  deleteCourse: (id) => axios.delete(`/courses/${id}`),
};