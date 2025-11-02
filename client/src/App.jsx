import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext'; // <-- 1. IMPORT

// --- Core Pages ---
import VerifyPage from './pages/VerifyPage';
import AdminLoginPage from './pages/AdminLoginPage';

// --- Admin Components ---
import PrivateRoute from './components/PrivateRoute';
import AdminLayout from './layouts/AdminLayout';
import SuperAdminRoute from './components/SuperAdminRoute';

// --- Admin Pages ---
import AdminDashboard from './pages/admin/AdminDashboard';
import DepartmentsPage from './pages/admin/DepartmentsPage';
import CoursesPage from './pages/admin/CoursesPage';
import StudentsPage from './pages/admin/StudentsPage';
import StudentDetailPage from './pages/admin/StudentDetailPage';
import ManageAdminsPage from './pages/admin/ManageAdminsPage';
import ProfilePage from './pages/admin/ProfilePage'; // <-- 2. IMPORT

function App() {
  return (
    // 3. WRAP EVERYTHING IN AuthProvider
    <AuthProvider>
      <Router>
        <Routes>
          {/* === Public Routes === */}
          <Route path="/" element={<VerifyPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* === Private Admin Routes === */}
          <Route 
            path="/admin" 
            element={
              <PrivateRoute>
                <AdminLayout />
              </PrivateRoute>
            }
          >
            {/* Regular Admin Routes */}
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="departments" element={<DepartmentsPage />} />
            <Route path="courses" element={<CoursesPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="student/:id" element={<StudentDetailPage />} />
            <Route path="profile" element={<ProfilePage />} /> {/* <-- 4. ADD PROFILE ROUTE */}
            <Route index element={<AdminDashboard />} /> 
            
            {/* SuperAdmin Route */}
            <Route 
              path="manage-admins" 
              element={
                <SuperAdminRoute>
                  <ManageAdminsPage />
                </SuperAdminRoute>
              } 
            />
          </Route>

          {/* Catch-all 404 route */}
          <Route path="*" element={<h1 className="p-8 text-2xl">404: Page Not Found</h1>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;