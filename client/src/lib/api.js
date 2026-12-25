import axios from "axios";
import { toast } from "@/hooks/use-toast";
import { clearSession, getToken } from "./session";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api",
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Logins last 7 days. After that every request fails until the old token is removed.
api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && getToken()) {
    clearSession();
    toast({ description: "You've been signed out. Sign in again to continue." });
  }
  return Promise.reject(error);
});

// The API's own message when there is one, or what to do about it.
export const errorText = (error, fallback = "Try again in a moment.") => {
  if (!error.response) return "Can't reach ArticOcean. Check your connection and try again.";
  return error.response.data?.message || fallback;
};
