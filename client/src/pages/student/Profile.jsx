import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaLock, FaEnvelope, FaPhone, FaIdCard, FaBuilding, FaCalendar, FaCheckCircle, FaExclamationCircle, FaGraduationCap, FaFileAlt, FaShieldAlt, FaArrowLeft, FaTrash } from 'react-icons/fa';
import { API_ENDPOINTS } from '../../config/api';

const Profile = () => {
  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [activeTab, setActiveTab] = useState('info');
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

  const tabs = [
    { id: 'info', label: 'Info', icon: FaUser },
    { id: 'grades', label: 'Grades', icon: FaGraduationCap },
    { id: 'transcript', label: 'Transcript', icon: FaFileAlt },
    { id: 'status', label: 'Status', icon: FaCheckCircle },
    { id: 'access', label: 'Access', icon: FaShieldAlt },
  ];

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

  const renderTabContent = () => {
    switch (activeTab) {
      case 'info':
        return (
          <div className="space-y-8">
            {/* Student Information */}
            <div>
              <h3 className="text-lg font-semibold text-neutral-800 mb-4">Student Information</h3>
              <p className="text-neutral-500 text-sm mb-6">Update student personal and academic details</p>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-neutral-700 text-sm font-semibold mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={student?.name || ''}
                    className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                    placeholder="Enter full name"
                    readOnly
                  />
                </div>

                <div>
                  <label className="block text-neutral-700 text-sm font-semibold mb-2">
                    Gender *
                  </label>
                  <select className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors">
                    <option>Female</option>
                    <option>Male</option>
                  </select>
                </div>

                <div>
                  <label className="block text-neutral-700 text-sm font-semibold mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    value={student?.email || ''}
                    className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                    placeholder="Enter email address"
                    readOnly
                  />
                </div>
              </div>
            </div>

            {/* Change Password Section */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center">
                  <FaLock className="text-primary text-lg" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-neutral-800">Change Password</h3>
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

      case 'grades':
        return (
          <div className="text-center py-12">
            <FaGraduationCap className="text-6xl text-neutral-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-neutral-600 mb-2">Grades Coming Soon</h3>
            <p className="text-neutral-500">Grade information will be available here.</p>
          </div>
        );

      case 'transcript':
        return (
          <div className="text-center py-12">
            <FaFileAlt className="text-6xl text-neutral-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-neutral-600 mb-2">Transcript</h3>
            <p className="text-neutral-500 mb-6">Download your official academic transcript.</p>
            <button className="px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors">
              Download Transcript
            </button>
          </div>
        );

      case 'status':
        return (
          <div className="text-center py-12">
            <div className={`w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center ${
              student?.status === 'Active' ? 'bg-green-100' : 'bg-blue-100'
            }`}>
              <FaCheckCircle className={`text-3xl ${
                student?.status === 'Active' ? 'text-green-600' : 'text-blue-600'
              }`} />
            </div>
            <h3 className="text-xl font-semibold text-neutral-800 mb-2">Student Status</h3>
            <span className={`inline-block px-4 py-2 rounded-full text-sm font-bold border ${
              student?.status === 'Graduated' ? 'bg-green-50 text-green-700 border-green-100' :
              student?.status === 'Active' ? 'bg-blue-50 text-blue-700 border-blue-100' :
              'bg-red-50 text-red-700 border-red-100'
            }`}>
              {student?.status}
            </span>
          </div>
        );

      case 'access':
        return (
          <div className="text-center py-12">
            <FaShieldAlt className="text-6xl text-neutral-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-neutral-600 mb-2">Access Management</h3>
            <p className="text-neutral-500">Access permissions and settings will be available here.</p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <button 
          onClick={() => navigate('/student/dashboard')}
          className="flex items-center gap-2 text-neutral-600 hover:text-neutral-800 transition-colors mb-4"
        >
          <FaArrowLeft />
          <span>Back to Students</span>
        </button>
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-800">{student?.name}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-2">
              <span className="text-neutral-500 font-mono text-sm">{student?.studentId}</span>
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                student?.status === 'Graduated' ? 'bg-green-50 text-green-700 border-green-100' :
                student?.status === 'Active' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                'bg-red-50 text-red-700 border-red-100'
              }`}>
                {student?.status}
              </span>
            </div>
          </div>
          
          <button className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-semibold">
            <FaTrash />
            Delete Student
          </button>
        </div>
      </div>

      {/* Responsive Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
        {/* Tab Navigation */}
        <div className="border-b border-neutral-200">
          {/* Desktop Tabs */}
          <div className="hidden lg:flex">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center gap-2 px-3 py-4 text-sm font-medium transition-colors border-b-2 min-w-0 ${
                    activeTab === tab.id
                      ? 'border-primary text-primary bg-primary/5'
                      : 'border-transparent text-neutral-600 hover:text-neutral-800 hover:bg-neutral-50'
                  }`}
                >
                  <Icon className="text-lg flex-shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tablet Tabs - Compact */}
          <div className="hidden sm:flex lg:hidden">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex flex-col items-center justify-center gap-1 px-2 py-3 text-xs font-medium transition-colors border-b-2 min-w-0 ${
                    activeTab === tab.id
                      ? 'border-primary text-primary bg-primary/5'
                      : 'border-transparent text-neutral-600 hover:text-neutral-800 hover:bg-neutral-50'
                  }`}
                >
                  <Icon className="text-base flex-shrink-0" />
                  <span className="truncate text-center leading-tight">
                    {tab.label.includes('(') ? tab.label.split(' ')[0] : tab.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile Tabs - Horizontal Scroll */}
          <div className="sm:hidden">
            <div className="flex overflow-x-auto scrollbar-hide">
              <div className="flex space-x-1 px-4 py-2 min-w-max">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2 text-sm font-medium whitespace-nowrap rounded-lg transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary text-white shadow-sm'
                          : 'text-neutral-600 hover:text-neutral-800 hover:bg-neutral-100'
                      }`}
                    >
                      <Icon className="text-base flex-shrink-0" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-6 sm:p-8">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default Profile;
