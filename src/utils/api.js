// src/utils/api.js
import axios from "axios";

const API_BASE = "http://localhost:4110";
//import.meta.env.VITE_API_BASE_URL ||


const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true, // important: backend sets httpOnly cookie
  headers: {
    Accept: "application/json",
  },
});

// Optional: simple response interceptor to unwrap data and handle 401 globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // You can centralize error handling here (e.g., redirect on 401)
    return Promise.reject(error);
  }
);

export default api;
