import axios from "./axios";

export const enrollmentApi = {
  enroll: (courseId) => axios.post("/enrollments", { courseId }),
  myEnrollments: () => axios.get("/enrollments/me"),
  allEnrollments: () => axios.get("/enrollments"),
  myProgressSummary: () => axios.get("/enrollments/progress/me"),
};