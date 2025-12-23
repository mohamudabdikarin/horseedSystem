import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import useApi from '../hooks/useApi'; // We'll use our API hook

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const api = useApi(); // Our pre-configured axios instance

  const fetchUser = useCallback(async () => {
    const token = localStorage.getItem('authToken');
    if (token) {
      try {
        // Use the new /api/users/me endpoint
        const response = await api.get('/users/me');
        setUser(response.data);
      } catch (error) {
        console.error('Failed to fetch user', error);
        // Token is invalid or expired
        localStorage.removeItem('authToken');
        localStorage.removeItem('userRole');
        setUser(null);
      }
    }
    setIsLoading(false);
  }, [api]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('userRole');
    setUser(null);
  };

  const value = {
    user,
    setUser,
    isLoading,
    isAuthenticated: !!user,
    fetchUser, // Expose fetchUser to update context after profile changes
    logout,
  };

  // We show a loading screen while we verify the user
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background-light">
        <p>Loading application...</p>
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};