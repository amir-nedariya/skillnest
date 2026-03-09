// src/api/certificate.api.js
import api from "./axios";

// Generate certificate
export const generateCertificate = (courseId) => {
  return api.post("/certificate/generate", { courseId });
};

// Get my certificates
export const getMyCertificates = () => {
  return api.get("/certificate");
};
