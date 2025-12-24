import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaLock, FaEnvelope, FaPhone, FaIdCard, FaBuilding, FaCalendar, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';
import { API_ENDPOINTS } from '../../config/api';

const Profile = () => {
  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('studentToken');
    if (!token) {
      navigate('/login');
      return;
    }

    fetchStudentData(token);
  }, [navigate]);

  const fetchStudentData = async (token) => {
    try {
      const response = await axios.get(API_ENDPOINTS.STUDENT.PROFILE, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStudent(response.data.student);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('studentToken');
        navigate('/login');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    if (passwordData.newPassword.length < 4) {
      setMessage({ type: 'error', text: 'Password must be at least 4 characters' });
      return;
    }

    const token = localStorage.getItem('studentToken');
    setIsChangingPassword(true);

    try {
      await axios.put(
        API_ENDPOINTS.STUDENT.CHANGE_PASSWORD,
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setMessage({ type: 'success', text: 'Password changed successfully!' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setMessage({ 
        type: 'error', 
        text: err.response?.data?.message || 'Failed to change password' 
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-4 text-neutral-500">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-800">My Profile</h1>
        <p className="text-neutral-500 mt-2">Manage your personal information and account settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Profile Card */}
        <div className="lg:col-span-1">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-neutral-100">
            <div className="flex flex-col items-center text-center">
              <div className="w-28 h-28 bg-gradient-to-br from-primary to-primary-700 rounded-full flex items-center justify-center mb-6 shadow-lg">
                <FaUser className="text-white text-5xl" />
              </div>
              <h2 className="text-2xl font-bold text-neutral-800 mb-2">{student?.name}</h2>
              <p className="text-neutral-500 font-mono text-sm mb-4">{student?.studentId}</p>
              <span className={`px-4 py-2 rounded-full text-sm font-bold border ${
                student?.status === 'Graduated' ? 'bg-green-50 text-green-700 border-green-100' :
                student?.status === 'Active' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                'bg-red-50 text-red-700 border-red-100'
              }`}>
                {student?.status}
              </span>
            </div>
          </div>
        </div>

        {/* Information Card */}
        <div className="lg:col-span-2">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-neutral-100">
            <h2 className="text-xl font-bold text-neutral-800 mb-6">Personal Information</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FaIdCard className="text-primary text-lg" />
                </div>
                <div className="flex-1">
                  <p className="text-neutral-400 text-xs uppercase tracking-wider font-semibold mb-1">Student ID</p>
                  <p className="font-bold text-neutral-800 font-mono">{student?.studentId}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FaUser className="text-primary text-lg" />
                </div>
                <div className="flex-1">
                  <p className="text-neutral-400 text-xs uppercase tracking-wider font-semibold mb-1">Full Name</p>
                  <p className="font-bold text-neutral-800">{student?.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FaBuilding className="text-primary text-lg" />
                </div>
                <div className="flex-1">
                  <p className="text-neutral-400 text-xs uppercase tracking-wider font-semibold mb-1">Department</p>
                  <p className="font-bold text-neutral-800">{student?.department?.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FaCalendar className="text-primary text-lg" />
                </div>
                <div className="flex-1">
                  <p className="text-neutral-400 text-xs uppercase tracking-wider font-semibold mb-1">Batch</p>
                  <p className="font-bold text-neutral-800">{student?.batch}</p>
                </div>
              </div>

              {student?.email && (
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FaEnvelope className="text-primary text-lg" />
                  </div>
                  <div className="flex-1">
                    <p className="text-neutral-400 text-xs uppercase tracking-wider font-semibold mb-1">Email</p>
                    <p className="font-bold text-neutral-800 break-all">{student.email}</p>
                  </div>
                </div>
              )}

              {student?.phone && (
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
                    <FaPhone className="text-primary text-lg" />
                  </div>
                  <div className="flex-1">
                    <p className="text-neutral-400 text-xs uppercase tracking-wider font-semibold mb-1">Phone</p>
                    <p className="font-bold text-neutral-800">{student.phone}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Section */}
      <div className="mt-8 bg-white p-8 rounded-xl shadow-sm border border-neutral-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center">
            <FaLock className="text-primary text-lg" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-neutral-800">Change Password</h2>
            <p className="text-neutral-500 text-sm">Update your account password for security</p>
          </div>
        </div>

        {message.text && (
          <div className={`mb-6 p-4 rounded-lg flex items-start gap-3 ${
            message.type === 'success' 
              ? 'bg-green-50 border border-green-100' 
              : 'bg-red-50 border border-red-100'
          }`}>
            {message.type === 'success' ? (
              <FaCheckCircle className="text-green-600 text-xl flex-shrink-0 mt-0.5" />
            ) : (
              <FaExclamationCircle className="text-red-600 text-xl flex-shrink-0 mt-0.5" />
            )}
            <p className={`text-sm font-medium ${
              message.type === 'success' ? 'text-green-800' : 'text-red-800'
            }`}>
              {message.text}
            </p>
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="max-w-xl">
          <div className="space-y-5">
            <div>
              <label className="block text-neutral-700 text-sm font-semibold mb-2">
                Current Password
              </label>
              <input
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                placeholder="Enter your current password"
                required
              />
            </div>

            <div>
              <label className="block text-neutral-700 text-sm font-semibold mb-2">
                New Password
              </label>
              <input
                type="password"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                placeholder="Enter new password (min 4 characters)"
                required
              />
            </div>

            <div>
              <label className="block text-neutral-700 text-sm font-semibold mb-2">
                Confirm New Password
              </label>
              <input
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                placeholder="Confirm your new password"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isChangingPassword}
            className="mt-6 px-8 py-3 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isChangingPassword ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                Changing Password...
              </>
            ) : (
              <>
                <FaLock />
                Change Password
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
