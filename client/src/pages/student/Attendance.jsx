import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaCalendarCheck, FaCalendarTimes, FaPercentage, FaCalendarAlt, FaFilter } from 'react-icons/fa';
import AnimatedCounter from '../../components/AnimatedCounter';
import { API_ENDPOINTS } from '../../config/api';

const Attendance = () => {
  const [attendanceData, setAttendanceData] = useState([]);
  const [statistics, setStatistics] = useState({
    totalDays: 0,
    presentDays: 0,
    absentDays: 0,
    attendanceRate: 0
  });
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('studentToken');
    if (!token) {
      navigate('/login');
      return;
    }

    fetchAttendanceData(token);
  }, [navigate]);

  const fetchAttendanceData = async (token, customDateRange = null) => {
    try {
      setIsLoading(true);
      let url = API_ENDPOINTS.STUDENT.ATTENDANCE;
      
      // Add date range parameters if provided
      if (customDateRange?.startDate && customDateRange?.endDate) {
        url += `?startDate=${customDateRange.startDate}&endDate=${customDateRange.endDate}`;
      }

      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setAttendanceData(response.data.attendanceRecords);
      setStatistics(response.data.statistics);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('studentToken');
        navigate('/login');
      } else {
        console.error('Failed to load attendance data:', err);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDateRangeFilter = (e) => {
    e.preventDefault();
    if (dateRange.startDate && dateRange.endDate) {
      const token = localStorage.getItem('studentToken');
      fetchAttendanceData(token, dateRange);
    }
  };

  const clearFilter = () => {
    setDateRange({ startDate: '', endDate: '' });
    const token = localStorage.getItem('studentToken');
    fetchAttendanceData(token);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent mx-auto"></div>
          <p className="mt-4 text-neutral-500">Loading attendance...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-[26px] font-bold text-[#1F2937] mb-1">My Attendance</h1>
        <p className="text-sm sm:text-[15px] text-[#6B7280]">Track your attendance record and statistics.</p>
      </div>

      {/* Statistics Cards - Responsive Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-6 sm:mb-8">
        <div className="bg-white p-3 sm:p-5 rounded-xl sm:rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-[13px] font-medium text-[#6B7280] uppercase tracking-wide mb-1">Total Days</p>
              <p className="text-lg sm:text-[24px] font-bold text-[#1F2937] group-hover:text-primary transition-colors">
                <AnimatedCounter end={statistics.totalDays} />
              </p>
            </div>
            <div className="w-8 h-8 sm:w-12 sm:h-12 bg-blue-50 rounded-lg sm:rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <FaCalendarAlt className="text-blue-500 text-sm sm:text-lg" />
            </div>
          </div>
        </div>

        <div className="bg-white p-3 sm:p-5 rounded-xl sm:rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-[13px] font-medium text-[#6B7280] uppercase tracking-wide mb-1">Present</p>
              <p className="text-lg sm:text-[24px] font-bold text-[#1F2937] group-hover:text-green-600 transition-colors">
                <AnimatedCounter end={statistics.presentDays} />
              </p>
            </div>
            <div className="w-8 h-8 sm:w-12 sm:h-12 bg-green-50 rounded-lg sm:rounded-xl flex items-center justify-center group-hover:bg-green-100 transition-colors">
              <FaCalendarCheck className="text-green-500 text-sm sm:text-lg" />
            </div>
          </div>
        </div>

        <div className="bg-white p-3 sm:p-5 rounded-xl sm:rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-[13px] font-medium text-[#6B7280] uppercase tracking-wide mb-1">Absent</p>
              <p className="text-lg sm:text-[24px] font-bold text-[#1F2937] group-hover:text-red-600 transition-colors">
                <AnimatedCounter end={statistics.absentDays} />
              </p>
            </div>
            <div className="w-8 h-8 sm:w-12 sm:h-12 bg-red-50 rounded-lg sm:rounded-xl flex items-center justify-center group-hover:bg-red-100 transition-colors">
              <FaCalendarTimes className="text-red-500 text-sm sm:text-lg" />
            </div>
          </div>
        </div>

        <div className="bg-white p-3 sm:p-5 rounded-xl sm:rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300 group">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs sm:text-[13px] font-medium text-[#6B7280] uppercase tracking-wide mb-1">Rate</p>
              <p className="text-lg sm:text-[24px] font-bold text-[#1F2937] group-hover:text-primary transition-colors">
                <AnimatedCounter end={statistics.attendanceRate} suffix="%" />
              </p>
            </div>
            <div className="w-8 h-8 sm:w-12 sm:h-12 bg-primary/10 rounded-lg sm:rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <FaPercentage className="text-primary text-sm sm:text-lg" />
            </div>
          </div>
        </div>
      </div>

      {/* Date Range Filter - Mobile Responsive */}
      <div className="bg-white p-4 sm:p-6 rounded-xl sm:rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 mb-6">
        <form onSubmit={handleDateRangeFilter} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="submit"
                disabled={!dateRange.startDate || !dateRange.endDate}
                className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm font-medium"
              >
                <FaFilter className="text-sm" />
                Filter
              </button>
              <button
                type="button"
                onClick={clearFilter}
                className="flex-1 sm:flex-none px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 text-sm font-medium"
              >
                Clear
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Attendance Records - Mobile Responsive */}
      <div className="bg-white rounded-xl sm:rounded-2xl shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-neutral-100 overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-neutral-100">
          <h2 className="text-lg font-semibold text-gray-900">Attendance Records</h2>
          <p className="text-sm text-gray-500 mt-1">
            {attendanceData.length > 0 
              ? `Showing ${attendanceData.length} records`
              : 'No attendance records found for the selected period'
            }
          </p>
        </div>

        {attendanceData.length > 0 ? (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Marked By</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notes</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {attendanceData.map((record) => (
                    <tr key={record._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(record.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          record.status === 'present' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {record.status === 'present' ? (
                            <FaCalendarCheck className="mr-1" />
                          ) : (
                            <FaCalendarTimes className="mr-1" />
                          )}
                          {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {record.markedBy?.name || 'System'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(record.markedAt).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {record.notes || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden divide-y divide-gray-200">
              {attendanceData.map((record) => (
                <div key={record._id} className="p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-gray-900">
                      {formatDate(record.date)}
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      record.status === 'present' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {record.status === 'present' ? (
                        <FaCalendarCheck className="mr-1" />
                      ) : (
                        <FaCalendarTimes className="mr-1" />
                      )}
                      {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Marked by:</span>
                      <div className="font-medium text-gray-900">{record.markedBy?.name || 'System'}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Time:</span>
                      <div className="font-medium text-gray-900">
                        {new Date(record.markedAt).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                  </div>
                  {record.notes && (
                    <div className="text-sm">
                      <span className="text-gray-500">Notes:</span>
                      <div className="text-gray-900 mt-1">{record.notes}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="p-8 sm:p-12 text-center">
            <FaCalendarAlt className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Attendance Records</h3>
            <p className="text-gray-500">
              No attendance records found for the selected time period.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;