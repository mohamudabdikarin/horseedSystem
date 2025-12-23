import React from 'react';
import { useAuth } from '../context/AuthContext';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AttendanceDashboard from '../pages/admin/AttendanceDashboard';

const RoleDashboard = () => {
  // Use localStorage directly for now to avoid auth context issues
  const userRole = localStorage.getItem('userRole');
  
  console.log('RoleDashboard - userRole from localStorage:', userRole);

  // Show attendance dashboard ONLY for AttendanceManager
  if (userRole === 'AttendanceManager') {
    console.log('Showing AttendanceDashboard for AttendanceManager');
    return <AttendanceDashboard />;
  }

  // Show admin dashboard for Admin and SuperAdmin
  console.log('Showing AdminDashboard for role:', userRole);
  return <AdminDashboard />;
};

export default RoleDashboard;