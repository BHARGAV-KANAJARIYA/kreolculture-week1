import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

export async function getHealth() {
  const res = await api.get("/health");
  return res.data;
}

export async function getStories() {
  const res = await api.get("/stories");
  return res.data?.data || [];
}

export async function getStoryBySlug(slug) {
  const res = await api.get(`/stories/${encodeURIComponent(slug)}`);
  return res.data?.data;
}

export default api;
