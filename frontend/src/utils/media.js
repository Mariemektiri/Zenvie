// By default the API is reached through the Vite proxy at /api (see
// vite.config.js). Set VITE_API_URL (e.g. https://api.example.com/api) to call
// a backend on another origin instead.
export const API_URL = import.meta.env.VITE_API_URL || "/api";

export const API_ORIGIN = /^https?:\/\//.test(API_URL) ? new URL(API_URL).origin : "";

// Uploaded files are stored as "/uploads/<name>" and served by the backend.
export const mediaUrl = (path) => {
  if (!path) return "";
  return path.startsWith("/uploads/") ? API_ORIGIN + path : path;
};
