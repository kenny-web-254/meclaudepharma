import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 8000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("pharmaos-token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("pharmaos-token");
    }
    return Promise.reject(error);
  }
);
