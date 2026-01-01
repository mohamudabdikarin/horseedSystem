import axios from 'axios';
import { useMemo } from 'react';

// Create a re-usable axios instance
const useApi = () => {
  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: `${import.meta.env.VITE_APP_BACKEND_URL}`, // Your backend URL
    });

    // This "interceptor" adds the auth token to every request
    instance.interceptors.request.use(
      (config) => {
        // Check for admin token first, then student token
        const adminToken = localStorage.getItem('authToken');
        const studentToken = localStorage.getItem('studentToken');
        
        const token = adminToken || studentToken;
        
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    return instance;
  }, []);

  return api;
};

export default useApi;