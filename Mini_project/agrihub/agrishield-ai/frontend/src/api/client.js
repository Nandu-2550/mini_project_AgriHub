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
  timeout: 25000,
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

// Automatically retry once on 503 (cold-start DB connecting) so users don't have to re-submit
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    if (!config || config._retriedOnColdStart) {
      return Promise.reject(error);
    }
    const status = error.response?.status;
    if (status === 503) {
      config._retriedOnColdStart = true;
      await new Promise((r) => setTimeout(r, 1500));
      return client(config);
    }
    return Promise.reject(error);
  }
);

let wakePromise = null;
let lastWakeAt = 0;

/**
 * Silently pings /api/health to wake up sleeping Render containers & MongoDB
 * while the user is still filling out the login/registration form.
 */
export function wakeUpBackend() {
  const now = Date.now();
  if (wakePromise || now - lastWakeAt < 60000) {
    return wakePromise;
  }
  lastWakeAt = now;
  wakePromise = client
    .get("/api/health", { timeout: 20000 })
    .catch(() => null)
    .finally(() => {
      wakePromise = null;
    });
  return wakePromise;
}

export default client;
