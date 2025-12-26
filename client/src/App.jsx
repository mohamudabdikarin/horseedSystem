import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'sonner';

import LandingPage from './pages/Landing';
import VerifyPage from './pages/Verify';
import LoginPage from './pages/Login';

import PrivateRoute from './components/PrivateRoute';
import AdminLayout from './layouts/AdminLayout';
import SuperAdminRoute from './components/SuperAdminRoute';

import RoleDashboard from './components/RoleDashboard';
import DepartmentsPage from './pages/admin/Departments';
import CoursesPage from './pages/admin/Courses';
import StudentsPage from './pages/admin/Students';
import StudentDetailPage from './pages/admin/StudentDetails';
import BulkGradeImport from './pages/admin/BulkGradeImport';
import ManageAdminsPage from './pages/admin/ManageAdmins';
import ProfilePage from './pages/admin/Profile';
import AttendancePage from './pages/admin/Attendance';

import StudentLayout from './layouts/StudentLayout';
import StudentDashboard from './pages/student/Dashboard';
import StudentCourses from './pages/student/Courses';
import StudentGrades from './pages/student/Grades';
import StudentDocuments from './pages/student/Documents';
import StudentProfile from './pages/student/Profile';
import StudentAttendance from './pages/student/Attendance';

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" richColors closeButton />
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route path="/student" element={<PrivateRoute requiredRole="student"><StudentLayout /></PrivateRoute>}>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="courses" element={<StudentCourses />} />
            <Route path="grades" element={<StudentGrades />} />
            <Route path="attendance" element={<StudentAttendance />} />
            <Route path="documents" element={<StudentDocuments />} />
            <Route path="profile" element={<StudentProfile />} />
            <Route index element={<StudentDashboard />} />
          </Route>

          <Route path="/admin" element={<PrivateRoute requiredRole="admin"><AdminLayout /></PrivateRoute>}>
            <Route path="dashboard" element={<RoleDashboard />} />
            <Route path="departments" element={<DepartmentsPage />} />
            <Route path="courses" element={<CoursesPage />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="student/:id" element={<StudentDetailPage />} />
            <Route path="bulk-import-grades" element={<BulkGradeImport />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="manage-admins" element={<SuperAdminRoute><ManageAdminsPage /></SuperAdminRoute>} />
            <Route index element={<RoleDashboard />} />
          </Route>

          <Route path="*" element={<h1 className="p-8 text-2xl">404: Page Not Found</h1>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;