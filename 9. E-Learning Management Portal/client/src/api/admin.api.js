import API from "./axios";

/* DASHBOARD */
export const getAdminDashboard = () => {
  return API.get("/admin/dashboard");
};

/* USERS */
export const getAllUsers = () => {
  return API.get("/admin/users");
};

export const changeUserRole = (id, role) => {
  return API.put(`/admin/users/${id}/role`, { role });
};

/* COURSES */
export const getAdminCourses = () => {
  return API.get("/admin/courses");
};

export const getPendingCourses = () => {
  return API.get("/admin/courses/pending");
};

export const approveCourse = (id) => {
  return API.put(`/admin/courses/${id}/approve`);
};

export const rejectCourse = (id) => {
  return API.put(`/admin/courses/${id}/reject`);
};
