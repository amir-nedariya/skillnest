import api from "./axios";

/* =========================
   DASHBOARD
========================= */

export const studentDashboard = () => {
  return api.get("/student/dashboard");
};

/* =========================
   COURSES
========================= */

export const myCourses = () => {
  return api.get("/student/courses");
};

/* =========================
   CERTIFICATES
========================= */

export const myCertificates = () => {
  return api.get("/student/certificates");
};

/* =========================
   PROGRESS
========================= */

export const saveProgress = (data) => {
  return api.post("/progress/save", data);
};

export const enrollCourse = (courseId) => {
  return api.post(`/enroll/${courseId}`);
};
