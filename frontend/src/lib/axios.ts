import axios from 'axios';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'react-hot-toast';

declare module 'axios' {
  export interface AxiosResponse<T = any> extends Promise<T> {}
}

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  withCredentials: true, // Crucial for HTTP-only cookies (refresh token)
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor: attach access token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Response interceptor: handle 401s and token refresh
api.interceptors.response.use(
  (response) => response.data, // Strip the axios wrapper, returning our standard `{ success, data, message }` payload
  async (error) => {
    const originalRequest = error.config;
    
    // Check if error is 401, not trying to refresh, and not hitting the refresh endpoint itself
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url.includes('/auth/refresh')) {
      originalRequest._retry = true;
      try {
        // Try refreshing token
        const res = await axios.post(`${api.defaults.baseURL}/auth/refresh`, {}, { withCredentials: true });
        
        if (res.data?.success && res.data?.data?.token) {
          const newToken = res.data.data.token;
          useAuthStore.getState().setToken(newToken);
          
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest); // Retry original request
        }
      } catch (refreshErr) {
        // Refresh failed, user is actually logged out
        useAuthStore.getState().logout();
        return Promise.reject(refreshErr);
      }
    }
    
    // Return standard error payload or default error
    const customError = error.response?.data || { success: false, message: 'Server connection error' };
    return Promise.reject(customError);
  }
);

export default api;
