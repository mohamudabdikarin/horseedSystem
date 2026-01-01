import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const fetchingRef = useRef(false);

  const fetchUser = useCallback(async () => {
    // Prevent multiple simultaneous calls
    if (fetchingRef.current || isInitialized) return;
    
    fetchingRef.current = true;
    
    try {
      // Check for admin token first
      const adminToken = localStorage.getItem('authToken');
      const studentToken = localStorage.getItem('studentToken');
      const studentData = localStorage.getItem('studentData');

      if (adminToken) {
        try {
          // Use direct axios call for admin users
          const response = await axios.get(`${import.meta.env.VITE_APP_BACKEND_URL}/users/me`, {
            headers: {
              Authorization: `Bearer ${adminToken}`
            }
          });
          setUser(response.data);
        } catch (error) {
          console.error('Failed to fetch admin user', error);
          // Token is invalid or expired
          localStorage.removeItem('authToken');
          localStorage.removeItem('userRole');
          setUser(null);
        }
      } else if (studentToken && studentData) {
        try {
          // For students, we already have the user data stored
          const parsedStudentData = JSON.parse(studentData);
          setUser({
            ...parsedStudentData,
            role: 'student'
          });
        } catch (error) {
          console.error('Failed to parse student data', error);
          localStorage.removeItem('studentToken');
          localStorage.removeItem('studentData');
          setUser(null);
        }
      } else {
        // No tokens found
        setUser(null);
      }
    } catch (error) {
      console.error('Error in fetchUser:', error);
      setUser(null);
    } finally {
      setIsLoading(false);
      setIsInitialized(true);
      fetchingRef.current = false;
    }
  }, [isInitialized]);

  useEffect(() => {
    if (!isInitialized) {
      fetchUser();
    }
  }, [fetchUser, isInitialized]);

  const logout = useCallback(() => {
    // Clear both admin and student tokens
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('studentToken');
    localStorage.removeItem('studentData');
    setUser(null);
    setIsInitialized(false); // Allow re-initialization after logout
  }, []);

  // Login function to be used by Login component
  const login = useCallback(async (identifier, password) => {
    try {
      const response = await axios.post(`${import.meta.env.VITE_APP_BACKEND_URL}/auth/unified-login`, {
        identifier,
        password,
      });

      const { token, role, user: userData } = response.data;

      if (role === 'student') {
        localStorage.setItem('studentToken', token);
        localStorage.setItem('studentData', JSON.stringify(userData));
        setUser({ ...userData, role: 'student' });
      } else {
        localStorage.setItem('authToken', token);
        localStorage.setItem('userRole', role);
        setUser(userData);
      }

      return { success: true, role };
    } catch (error) {
      console.error('Login failed:', error);
      return { 
        success: false, 
        error: error.response?.data?.message || 'Login failed. Please check your credentials.' 
      };
    }
  }, []);

  // Memoize the context value to prevent unnecessary re-renders
  const value = useMemo(() => ({
    user,
    setUser,
    isLoading,
    isAuthenticated: !!user,
    fetchUser,
    login,
    logout,
  }), [user, isLoading, fetchUser, login, logout]);

  // We show a loading screen while we verify the user
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background-light">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};