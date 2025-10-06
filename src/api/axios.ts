// src/api/axios.ts
import axios from "axios";

const BASE_URL =
  (import.meta as ImportMeta).env?.VITE_API_BASE_URL?.trim?.() ||
  "https://vmps-production.up.railway.app";

const API = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: false,
  timeout: 20000,
});

function getToken(): string | null {
  return (
    localStorage.getItem("vmps_token") ||
    localStorage.getItem("accessToken") ||
    localStorage.getItem("token")
  );
}

API.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers = config.headers || {};
      if (!config.headers["Authorization"]) {
        config.headers["Authorization"] = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

API.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    if (status === 401 || status === 403) {
      // optional: auto sign-out
      // localStorage.removeItem("vmps_token");
      // window.location.replace("/signin");
    }
    return Promise.reject(error);
  }
);

// Support both import styles:
//   import API from "...";
//   import { API } from "...";
export { API };
export default API;