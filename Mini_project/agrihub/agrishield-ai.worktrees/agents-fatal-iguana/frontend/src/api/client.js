import axios from "axios";

const backendPort = import.meta.env.VITE_BACKEND_PORT || '5000';
const hostname = window.location.hostname;
const isLocalHost = hostname === 'localhost'
  || hostname === '127.0.0.1'
  || hostname.startsWith('192.168.')
  || hostname.startsWith('10.')
  || /^172\.(1[6-9]|2\d|3[01])\./.test(hostname);

const API_BASE_URL = isLocalHost
  ? `http://localhost:${backendPort}`
  : import.meta.env.VITE_API_BASE_URL || "https://pes-hack.onrender.com";

const client = axios.create({
  baseURL: API_BASE_URL,
});

client.interceptors.request.use(
  (config) => {
    // AuthContext persists token under `agrishield_token`.
    const token = localStorage.getItem("agrishield_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default client;
