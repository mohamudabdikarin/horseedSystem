import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { 
  FaUsers, 
  FaUserCheck, 
  FaUserTimes, 
  FaCalendarAlt,
  FaChartLine,
  FaClock
} from 'react-icons/fa';
import AnimatedCounter from '../../components/AnimatedCounter';
import { API_ENDPOINTS } from '../../config/api';

const AttendanceDashboard = () => {
  const [todayStats, setTodayStats] = useState(null);
  const [weeklyStats, setWeeklyStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const today = new Date().toISOString().split('T')[0];
      
      // Get today's attendance
      const todayResponse = await axios.get(API_ENDPOINTS.ADMIN.ATTENDANCE.DATE(today), {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Get weekly stats
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - 7);
      const weeklyResponse = await axios.get(API_ENDPOINTS.ADMIN.ATTENDANCE.STATS, {
        params: {
          startDate: weekStart.toISOString().split('T')[0],
          endDate: today
        },
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setTodayStats({
        totalStudents: todayResponse.data.totalStudents,
        presentCount: todayResponse.data.presentCount,
        absentCount: todayResponse.data.absentCount,
        unmarkedCount: todayResponse.data.totalStudents - todayResponse.data.presentCount - todayResponse.data.absentCount
      });
      
      setWeeklyStats(weeklyResponse.data.summary);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTodayAttendanceRate = () => {
    if (!todayStats) return 0;
    const total = todayStats.presentCount + todayStats.absentCount;
    return total > 0 ? ((todayStats.presentCount / total) * 100).toFixed(1) : 0;
  };

  const getCompletionRate = () => {
    if (!todayStats) return 0;
    const marked = todayStats.presentCount + todayStats.absentCount;
    return ((marked / todayStats.totalStudents) * 100).toFixed(1);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Attendance Dashboard</h1>
          <p className="text-neutral-500 mt-1">Today's attendance overview and quick actions</p>
        </div>
        
        <Link 
          to="/admin/attendance"
          className="px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors flex items-center gap-2"
        >
          <FaCalendarAlt />
          Mark Attendance
        </Link>
      </div>

      {/* Today's Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-500 text-sm font-medium">Total Students</p>
              <p className="text-3xl font-bold text-neutral-800 mt-1">
                <AnimatedCounter end={todayStats?.totalStudents || 0} duration={2000} />
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
              <FaUsers className="text-blue-600 text-xl" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-500 text-sm font-medium">Present Today</p>
              <p className="text-3xl font-bold text-green-600 mt-1">
                <AnimatedCounter end={todayStats?.presentCount || 0} duration={2000} />
              </p>
            </div>
            <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
              <FaUserCheck className="text-green-600 text-xl" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-500 text-sm font-medium">Absent Today</p>
              <p className="text-3xl font-bold text-red-600 mt-1">
                <AnimatedCounter end={todayStats?.absentCount || 0} duration={2000} />
              </p>
            </div>
            <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center">
              <FaUserTimes className="text-red-600 text-xl" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-500 text-sm font-medium">Attendance Rate</p>
              <p className="text-3xl font-bold text-primary mt-1">
                <AnimatedCounter end={parseFloat(getTodayAttendanceRate())} duration={2000} decimals={1} suffix="%" />
              </p>
            </div>
            <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
              <FaChartLine className="text-primary text-xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Progress Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Progress */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-neutral-800">Today's Progress</h3>
            <FaClock className="text-neutral-400" />
          </div>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm text-neutral-600 mb-2">
                <span>Completion Rate</span>
                <span>{getCompletionRate()}%</span>
              </div>
              <div className="w-full bg-neutral-200 rounded-full h-3">
                <div 
                  className="bg-primary h-3 rounded-full transition-all duration-1000"
                  style={{ width: `${getCompletionRate()}%` }}
                ></div>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-green-50 p-3 rounded-lg">
                <div className="text-lg font-bold text-green-600">{todayStats?.presentCount || 0}</div>
                <div className="text-xs text-green-700">Present</div>
              </div>
              <div className="bg-red-50 p-3 rounded-lg">
                <div className="text-lg font-bold text-red-600">{todayStats?.absentCount || 0}</div>
                <div className="text-xs text-red-700">Absent</div>
              </div>
              <div className="bg-orange-50 p-3 rounded-lg">
                <div className="text-lg font-bold text-orange-600">{todayStats?.unmarkedCount || 0}</div>
                <div className="text-xs text-orange-700">Unmarked</div>
              </div>
            </div>
          </div>
        </div>

        {/* Weekly Overview */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-neutral-800">Weekly Overview</h3>
            <FaChartLine className="text-neutral-400" />
          </div>
          
          {weeklyStats ? (
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold text-primary mb-1">
                  {weeklyStats.attendanceRate}%
                </div>
                <div className="text-sm text-neutral-500">Average Attendance Rate</div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="bg-green-50 p-3 rounded-lg">
                  <div className="text-lg font-bold text-green-600">{weeklyStats.presentCount}</div>
                  <div className="text-xs text-green-700">Total Present</div>
                </div>
                <div className="bg-red-50 p-3 rounded-lg">
                  <div className="text-lg font-bold text-red-600">{weeklyStats.absentCount}</div>
                  <div className="text-xs text-red-700">Total Absent</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center text-neutral-400 py-8">
              <p>No weekly data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100">
        <h3 className="text-lg font-semibold text-neutral-800 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link 
            to="/admin/attendance"
            className="p-4 border border-neutral-200 rounded-lg hover:border-primary hover:bg-primary-50 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                <FaCalendarAlt />
              </div>
              <div>
                <div className="font-semibold text-neutral-800">Mark Attendance</div>
                <div className="text-sm text-neutral-500">Take today's attendance</div>
              </div>
            </div>
          </Link>
          
          <Link 
            to="/admin/attendance"
            className="p-4 border border-neutral-200 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center group-hover:bg-green-500 group-hover:text-white transition-colors">
                <FaChartLine />
              </div>
              <div>
                <div className="font-semibold text-neutral-800">View Reports</div>
                <div className="text-sm text-neutral-500">Attendance statistics</div>
              </div>
            </div>
          </Link>
          
          <div className="p-4 border border-neutral-200 rounded-lg opacity-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center">
                <FaUsers />
              </div>
              <div>
                <div className="font-semibold text-neutral-800">Student List</div>
                <div className="text-sm text-neutral-500">View all students</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceDashboard;