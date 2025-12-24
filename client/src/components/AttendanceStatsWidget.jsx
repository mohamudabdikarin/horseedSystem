import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FaUserCheck, FaUserTimes, FaCalendarAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { API_ENDPOINTS } from '../config/api';

const AttendanceStatsWidget = () => {
  const [todayStats, setTodayStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchTodayAttendance();
  }, []);

  const fetchTodayAttendance = async () => {
    try {
      const token = localStorage.getItem('authToken');
      const today = new Date().toISOString().split('T')[0];
      
      const response = await axios.get(API_ENDPOINTS.ADMIN.ATTENDANCE.DATE(today), {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setTodayStats({
        totalStudents: response.data.totalStudents,
        presentCount: response.data.presentCount,
        absentCount: response.data.absentCount,
        unmarkedCount: response.data.totalStudents - response.data.presentCount - response.data.absentCount
      });
    } catch (error) {
      console.error('Failed to fetch today attendance:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getAttendanceRate = () => {
    if (!todayStats) return 0;
    const total = todayStats.presentCount + todayStats.absentCount;
    return total > 0 ? ((todayStats.presentCount / total) * 100).toFixed(1) : 0;
  };

  if (isLoading) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100">
        <div className="animate-pulse">
          <div className="h-4 bg-neutral-200 rounded w-1/2 mb-4"></div>
          <div className="space-y-3">
            <div className="h-3 bg-neutral-200 rounded"></div>
            <div className="h-3 bg-neutral-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-neutral-800 flex items-center gap-2">
          <FaCalendarAlt className="text-primary" />
          Today's Attendance
        </h3>
        <Link 
          to="/admin/attendance"
          className="text-sm text-primary hover:text-primary-700 font-medium hover:underline"
        >
          View All →
        </Link>
      </div>

      {todayStats ? (
        <div className="space-y-4">
          {/* Attendance Rate */}
          <div className="text-center">
            <div className="text-3xl font-bold text-primary mb-1">
              {getAttendanceRate()}%
            </div>
            <div className="text-sm text-neutral-500">Attendance Rate</div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="flex items-center justify-center mb-1">
                <FaUserCheck className="text-green-600 text-lg" />
              </div>
              <div className="text-lg font-bold text-green-600">
                {todayStats.presentCount}
              </div>
              <div className="text-xs text-green-700">Present</div>
            </div>

            <div className="bg-red-50 p-3 rounded-lg">
              <div className="flex items-center justify-center mb-1">
                <FaUserTimes className="text-red-600 text-lg" />
              </div>
              <div className="text-lg font-bold text-red-600">
                {todayStats.absentCount}
              </div>
              <div className="text-xs text-red-700">Absent</div>
            </div>

            <div className="bg-orange-50 p-3 rounded-lg">
              <div className="flex items-center justify-center mb-1">
                <div className="w-4 h-4 bg-orange-600 rounded-full"></div>
              </div>
              <div className="text-lg font-bold text-orange-600">
                {todayStats.unmarkedCount}
              </div>
              <div className="text-xs text-orange-700">Unmarked</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-4">
            <div className="flex justify-between text-xs text-neutral-500 mb-1">
              <span>Progress</span>
              <span>{todayStats.presentCount + todayStats.absentCount} / {todayStats.totalStudents}</span>
            </div>
            <div className="w-full bg-neutral-200 rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${((todayStats.presentCount + todayStats.absentCount) / todayStats.totalStudents) * 100}%` 
                }}
              ></div>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8">
          <div className="text-neutral-400 mb-2">No attendance data</div>
          <Link 
            to="/admin/attendance"
            className="text-sm text-primary hover:text-primary-700 font-medium"
          >
            Mark Attendance →
          </Link>
        </div>
      )}
    </div>
  );
};

export default AttendanceStatsWidget;