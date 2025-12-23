import React from 'react';
import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children }) => {
  // Check for the token in localStorage
  const token = localStorage.getItem('authToken');

  // If token exists, render the children (AdminLayout)
  // If not, redirect to login
  return token ? children : <Navigate to="/login" replace />;
};

export default PrivateRoute;