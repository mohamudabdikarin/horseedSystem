import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const PrivateRoute = ({ children, requiredRole = null }) => {
  const { user, isLoading } = useAuth();

  // Show loading while checking authentication
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background-light">
        <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  // If not authenticated, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If role is required and user doesn't have it, redirect appropriately
  if (requiredRole) {
    if (requiredRole === 'admin' && user.role !== 'admin' && user.role !== 'superadmin') {
      // Non-admin trying to access admin routes - redirect to student dashboard
      return <Navigate to="/student/dashboard" replace />;
    }
    if (requiredRole === 'student' && user.role !== 'student') {
      // Non-student trying to access student routes - redirect to admin dashboard
      return <Navigate to="/admin/dashboard" replace />;
    }
  }

  // User is authenticated and has correct role
  return children;
};

export default PrivateRoute;