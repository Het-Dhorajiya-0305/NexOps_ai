import axios from "axios";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Backend health check
export async function getBackendHealth() {
  const response = await api.get("/api/health");
  return response.data;
}

export default api; 