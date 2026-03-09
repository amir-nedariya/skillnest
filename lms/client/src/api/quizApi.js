import axios from "./axios";

export const quizApi = {
  getQuizzesByCourse: (courseId) => axios.get(`/quizzes/course/${courseId}`),
  createQuiz: (courseId, data) => axios.post(`/quizzes/course/${courseId}`, data),
  updateQuiz: (quizId, data) => axios.put(`/quizzes/${quizId}`, data),
  deleteQuiz: (quizId) => axios.delete(`/quizzes/${quizId}`),
  submitQuiz: (quizId, answers) => axios.post(`/quizzes/${quizId}/submit`, { answers }),
};