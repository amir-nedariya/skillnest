import axios from "./axios";

export const userApi = {
  getUsers: (role) => axios.get(`/users${role ? `?role=${role}` : ""}`),
  createUser: (data) => axios.post("/users", data),
  updateUser: (id, data) => axios.put(`/users/${id}`, data),
  deleteUser: (id) => axios.delete(`/users/${id}`),

  updateMyProfile: (data) => axios.put("/users/me/profile", data),
  changePassword: (data) => axios.put("/users/me/password", data),
};