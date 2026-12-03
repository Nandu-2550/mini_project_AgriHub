import axios from "axios";

const isLocal =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1" ||
  /^10\.\d+\.\d+\.\d+$/.test(window.location.hostname) ||
  /^192\.168\.\d+\.\d+$/.test(window.location.hostname);

// In local development, use relative paths so Vite's proxy automatically routes to http://127.0.0.1:5000 without CORS
const API_BASE_URL = isLocal
  ? ""
  : (import.meta.env.VITE_API_URL || "https://pes-hack.onrender.com");

const client = axios.create({
  baseURL: API_BASE_URL,
});

client.interceptors.request.use(
  (config) => {
    // AuthContext persists token under `agrihub_token`.
    const token = localStorage.getItem("agrihub_token") || localStorage.getItem("agrishield_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default client;
