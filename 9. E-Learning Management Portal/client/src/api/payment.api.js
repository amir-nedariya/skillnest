import api from "./axios";

export const createPayment = (courseId) =>
  api.post("/payment/create", { courseId });

export const verifyPayment = (data) =>
  api.post("/payment/verify", data);
