import axios from "./axios";

export const videoApi = {
  getCourseVideosWithProgress: (courseId) => axios.get(`/videos/course/${courseId}`),
  getCourseVideosRaw: (courseId) => axios.get(`/videos/course/${courseId}/raw`),

  createVideo: (courseId, data) => axios.post(`/videos/course/${courseId}`, data),
  updateVideo: (videoId, data) => axios.put(`/videos/${videoId}`, data),
  deleteVideo: (videoId) => axios.delete(`/videos/${videoId}`),

  updateProgress: (videoId, progress) => axios.put(`/videos/${videoId}/progress`, { progress }),
};