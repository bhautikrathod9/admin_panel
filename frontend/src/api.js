import axios from "axios";

// Shared API client used across frontend components.
// Defaults to Vite proxy path (/api) in local development.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "/api",
  headers: { "Content-Type": "application/json" },
});

export default api;
