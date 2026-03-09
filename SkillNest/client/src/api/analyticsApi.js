import axios from "./axios";

export const analyticsApi = {
  getAnalytics: () => axios.get("/analytics"),
};