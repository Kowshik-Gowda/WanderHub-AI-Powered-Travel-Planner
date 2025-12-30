// frontend/src/utils/api.js
import axios from "axios";

// Use environment variable or fallback to default port
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: API_BASE_URL,  // backend server
});

// Add token automatically to every request (except auth routes)
api.interceptors.request.use((config) => {
  // Skip token for auth routes since user isn't logged in yet
  if (!config.url.includes('/api/auth/')) {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401 errors - automatically logout on token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config.url.includes('/api/auth/')) {
      // Token expired or invalid - clear auth
      localStorage.removeItem("token");
      
      // Dispatch custom event to notify auth store
      window.dispatchEvent(new Event('auth:logout'));
      
      // Only redirect if we're not already on login/register page
      if (!window.location.pathname.includes('/login') && !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
