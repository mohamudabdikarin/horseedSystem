import axios from 'axios';
import { useMemo } from 'react';

// Create a re-usable axios instance
const useApi = () => {
  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: 'http://localhost:5001/api', // Your backend URL
    });

    // This "interceptor" adds the auth token to every request
    instance.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('authToken');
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