import React from 'react';
import { Navigate } from 'react-router-dom';

// Note: We no longer need 'Outlet' from 'react-router-dom'
const SuperAdminRoute = ({ children }) => {
  // Get the user's role from local storage
  const userRole = localStorage.getItem('userRole');

  // Check if the user is a SuperAdmin
  return userRole === 'SuperAdmin' ? (
    children // <-- THIS IS THE FIX (was <Outlet />)
  ) : (
    <Navigate to="/admin/dashboard" replace /> // If no, redirect
  );
};

export default SuperAdminRoute;