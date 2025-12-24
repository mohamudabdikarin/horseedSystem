import { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { 
  FaCheck, 
  FaTimes, 
  FaCalendarAlt, 
  FaUsers, 
  FaUserCheck, 
  FaUserTimes,
  FaChartBar,
  FaFilter,
  FaSearch,
  FaSave
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { API_ENDPOINTS } from '../../config/api';

const Attendance = () => {
  console.log('🎯 Attendance component loaded!');
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [attendanceStatusFilter, setAttendanceStatusFilter] = useState('all'); // 'all', 'present', 'absent', 'unmarked'
  const [stats, setStats] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [pendingChanges, setPendingChanges] = useState({});
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    fetchAttendanceData();
    fetchDepartments();
  }, [selectedDate]);

  useEffect(() => {
    filterData();
  }, [attendanceData, selectedDepartment, searchQuery, attendanceStatusFilter]);



  const fetchDepartments = async () => {
    console.log('🏢 fetchDepartments called');
    try {
      const token = localStorage.getItem('authToken');
      console.log('📡 Making API call to:', API_ENDPOINTS.ADMIN.DEPARTMENTS);
      const response = await axios.get(API_ENDPOINTS.ADMIN.DEPARTMENTS, {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('✅ Departments response:', response.data);
      setDepartments(response.data);
    } catch (error) {
      console.error('❌ Failed to fetch departments:', error);
    }
  };

  const fetchAttendanceData = async () => {
    console.log('🔄 fetchAttendanceData called for date:', selectedDate);
    setIsLoading(true);
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        toast.error('Authentication token not found. Please login again.');
        return;
      }

      console.log('📡 Making API call to:', API_ENDPOINTS.ADMIN.ATTENDANCE.DATE(selectedDate));
      const response = await axios.get(API_ENDPOINTS.ADMIN.ATTENDANCE.DATE(selectedDate), {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('✅ Attendance response:', response.data);
      
      setAttendanceData(response.data.attendanceData || []);
      setStats({
        totalStudents: response.data.totalStudents || 0,
        presentCount: response.data.presentCount || 0,
        absentCount: response.data.absentCount || 0,
        unmarkedCount: (response.data.totalStudents || 0) - (response.data.presentCount || 0) - (response.data.absentCount || 0)
      });
    } catch (error) {
      console.error('❌ Fetch attendance error:', error);
      if (error.response?.status === 401) {
        toast.error('Authentication failed. Please login again.');
        // Optionally redirect to login
      } else if (error.response?.status === 403) {
        toast.error('Access denied. You do not have permission to view attendance.');
      } else {
        toast.error(error.response?.data?.message || 'Failed to fetch attendance data');
      }
      
      // Set empty data on error
      setAttendanceData([]);
      setStats({
        totalStudents: 0,
        presentCount: 0,
        absentCount: 0,
        unmarkedCount: 0
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterData = () => {
    let filtered = [...attendanceData];

    // Filter by department
    if (selectedDepartment) {
      filtered = filtered.filter(item => 
        item.student.department?._id === selectedDepartment
      );
    }

    // Filter by attendance status
    if (attendanceStatusFilter !== 'all') {
      if (attendanceStatusFilter === 'present') {
        filtered = filtered.filter(item => item.attendance?.status === 'present');
      } else if (attendanceStatusFilter === 'absent') {
        filtered = filtered.filter(item => item.attendance?.status === 'absent');
      } else if (attendanceStatusFilter === 'unmarked') {
        filtered = filtered.filter(item => !item.attendance);
      }
    }

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(item => 
        item.student.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.student.department?.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredData(filtered);
  };

  const toggleAttendance = (studentId, status) => {
    // Update local state immediately
    setAttendanceData(prev => prev.map(item => {
      if (item.student._id === studentId) {
        return {
          ...item,
          attendance: {
            ...item.attendance,
            status,
            markedAt: new Date().toISOString()
          }
        };
      }
      return item;
    }));
    
    // Track pending changes
    setPendingChanges(prev => ({
      ...prev,
      [studentId]: { studentId, status }
    }));
    
    setHasUnsavedChanges(true);
  };

  const saveAttendance = async () => {
    if (Object.keys(pendingChanges).length === 0) {
      toast.info('No changes to save');
      return;
    }

    setIsSaving(true);
    
    try {
      const token = localStorage.getItem('authToken');
      const attendanceRecords = Object.values(pendingChanges);
      
      await axios.post(API_ENDPOINTS.ADMIN.ATTENDANCE.BULK_MARK, {
        attendanceRecords,
        date: selectedDate
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Clear pending changes
      setPendingChanges({});
      setHasUnsavedChanges(false);
      
      // Refresh data to get updated stats
      await fetchAttendanceData();
      
      toast.success(`Saved attendance for ${attendanceRecords.length} student(s)`);
    } catch (error) {
      toast.error('Failed to save attendance');
      console.error('Save attendance error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const discardChanges = () => {
    setPendingChanges({});
    setHasUnsavedChanges(false);
    fetchAttendanceData();
    toast.info('Changes discarded');
  };

  const getAttendanceRate = () => {
    const total = stats.presentCount + stats.absentCount;
    return total > 0 ? ((stats.presentCount / total) * 100).toFixed(1) : 0;
  };

  const clearFilters = () => {
    setSelectedDepartment('');
    setSearchQuery('');
    setAttendanceStatusFilter('all');
  };

  const markAllAttendance = (status) => {
    const unmarkedStudents = filteredData.filter(item => !item.attendance);
    
    if (unmarkedStudents.length === 0) {
      toast.info('All students already have attendance marked');
      return;
    }
    
    // Update local state for all unmarked students
    const newChanges = { ...pendingChanges };
    
    unmarkedStudents.forEach(item => {
      newChanges[item.student._id] = {
        studentId: item.student._id,
        status
      };
    });
    
    // Update attendance data
    setAttendanceData(prev => prev.map(item => {
      if (newChanges[item.student._id]) {
        return {
          ...item,
          attendance: {
            ...item.attendance,
            status,
            markedAt: new Date().toISOString()
          }
        };
      }
      return item;
    }));
    
    setPendingChanges(newChanges);
    setHasUnsavedChanges(true);
    
    toast.info(`Marked ${unmarkedStudents.length} students as ${status}. Click Save to confirm.`);
  };

  const isToday = selectedDate === new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-800">Attendance Management</h1>
          <p className="text-neutral-500 mt-1">Mark and track student attendance</p>
          {hasUnsavedChanges && (
            <p className="text-orange-600 text-sm mt-1 font-medium">
              You have unsaved changes ({Object.keys(pendingChanges).length} student(s))
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                if (hasUnsavedChanges) {
                  if (window.confirm('You have unsaved changes. Do you want to discard them?')) {
                    setPendingChanges({});
                    setHasUnsavedChanges(false);
                    setSelectedDate(e.target.value);
                  }
                } else {
                  setSelectedDate(e.target.value);
                }
              }}
              className="pl-10 pr-4 py-2 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          {isToday && (
            <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
              Today
            </span>
          )}
          
          {/* Save/Discard Buttons */}
          {hasUnsavedChanges && (
            <div className="flex items-center gap-2">
              <button
                onClick={discardChanges}
                disabled={isSaving}
                className="px-4 py-2 bg-neutral-100 text-neutral-700 font-medium rounded-lg hover:bg-neutral-200 transition-colors disabled:opacity-50"
              >
                Discard
              </button>
              <button
                onClick={saveAttendance}
                disabled={isSaving}
                className="px-4 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                <FaSave />
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-500 text-sm font-medium">Total Students</p>
              <p className="text-2xl font-bold text-neutral-800">{filteredData.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
              <FaUsers className="text-blue-600 text-xl" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-500 text-sm font-medium">Present</p>
              <p className="text-2xl font-bold text-green-600">
                {filteredData.filter(item => item.attendance?.status === 'present').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
              <FaUserCheck className="text-green-600 text-xl" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-500 text-sm font-medium">Absent</p>
              <p className="text-2xl font-bold text-red-600">
                {filteredData.filter(item => item.attendance?.status === 'absent').length}
              </p>
            </div>
            <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center">
              <FaUserTimes className="text-red-600 text-xl" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-neutral-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-neutral-500 text-sm font-medium">Attendance Rate</p>
              <p className="text-2xl font-bold text-primary">{getAttendanceRate()}%</p>
            </div>
            <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
              <FaChartBar className="text-primary text-xl" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-neutral-100">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="flex items-center gap-2 text-neutral-700 font-medium">
            <FaFilter className="text-primary" />
            Filters:
          </div>
          
          {/* Department Filter */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-neutral-600">Department:</label>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="px-3 py-2 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
            >
              <option value="">All Departments</option>
              {departments.map(dept => (
                <option key={dept._id} value={dept._id}>{dept.name}</option>
              ))}
            </select>
          </div>

          {/* Attendance Status Filter */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-neutral-600">Status:</label>
            <select
              value={attendanceStatusFilter}
              onChange={(e) => setAttendanceStatusFilter(e.target.value)}
              className="px-3 py-2 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
            >
              <option value="all">All Students</option>
              <option value="present">Present Only</option>
              <option value="absent">Absent Only</option>
              <option value="unmarked">Unmarked Only</option>
            </select>
          </div>

          {/* Search Filter */}
          <div className="flex items-center gap-2 flex-1">
            <label className="text-sm font-medium text-neutral-600">Search:</label>
            <div className="relative flex-1 max-w-xs">
              <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-400 text-sm" />
              <input
                type="text"
                placeholder="Search by name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-4 py-2 border border-neutral-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm w-full"
              />
            </div>
          </div>

          {/* Clear Filters */}
          {(selectedDepartment || searchQuery || attendanceStatusFilter !== 'all') && (
            <button
              onClick={clearFilters}
              className="px-3 py-2 text-sm text-neutral-600 hover:text-neutral-800 underline"
            >
              Clear Filters
            </button>
          )}
        </div>

        {/* Filter Summary */}
        <div className="mt-3 text-sm text-neutral-500 flex items-center gap-2 flex-wrap">
          <span>Showing {filteredData.length} of {attendanceData.length} students</span>
          {selectedDepartment && (
            <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded-full text-xs">
              {departments.find(d => d._id === selectedDepartment)?.name}
            </span>
          )}
          {attendanceStatusFilter !== 'all' && (
            <span className={`px-2 py-1 rounded-full text-xs ${
              attendanceStatusFilter === 'present' ? 'bg-green-100 text-green-700' :
              attendanceStatusFilter === 'absent' ? 'bg-red-100 text-red-700' :
              'bg-orange-100 text-orange-700'
            }`}>
              {attendanceStatusFilter === 'present' ? 'Present' :
               attendanceStatusFilter === 'absent' ? 'Absent' :
               'Unmarked'}
            </span>
          )}
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-xl shadow-sm border border-neutral-100 overflow-hidden">
        <div className="p-6 border-b border-neutral-100">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-neutral-800">
              Attendance for {new Date(selectedDate).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </h2>
            
            <div className="flex items-center gap-3">
              {/* Bulk Actions */}
              {filteredData.filter(item => !item.attendance).length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-neutral-500">Quick Actions:</span>
                  <button
                    onClick={() => markAllAttendance('present')}
                    className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-lg hover:bg-green-200 transition-colors"
                  >
                    Mark All Present
                  </button>
                  <button
                    onClick={() => markAllAttendance('absent')}
                    className="px-3 py-1 bg-red-100 text-red-700 text-sm font-medium rounded-lg hover:bg-red-200 transition-colors"
                  >
                    Mark All Absent
                  </button>
                </div>
              )}
              
              {/* Unmarked Count */}
              <div className="text-sm text-neutral-500">
                {filteredData.filter(item => !item.attendance).length > 0 && (
                  <span className="text-orange-600 font-medium">
                    {filteredData.filter(item => !item.attendance).length} unmarked
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-primary border-t-transparent"></div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50">
                <tr>
                  <th className="text-left py-4 px-6 font-semibold text-neutral-700">Student</th>
                  <th className="text-left py-4 px-6 font-semibold text-neutral-700">Student ID</th>
                  <th className="text-left py-4 px-6 font-semibold text-neutral-700">Department</th>
                  <th className="text-center py-4 px-6 font-semibold text-neutral-700">
                    <div className="flex flex-col items-center gap-2">
                      <span>Present</span>
                      <button
                        onClick={() => markAllAttendance('present')}
                        disabled={filteredData.filter(item => !item.attendance).length === 0}
                        className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded hover:bg-green-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Mark All
                      </button>
                    </div>
                  </th>
                  <th className="text-center py-4 px-6 font-semibold text-neutral-700">
                    <div className="flex flex-col items-center gap-2">
                      <span>Absent</span>
                      <button
                        onClick={() => markAllAttendance('absent')}
                        disabled={filteredData.filter(item => !item.attendance).length === 0}
                        className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded hover:bg-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Mark All
                      </button>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                <AnimatePresence>
                  {filteredData.map((item, index) => {
                    const isPresent = item.attendance?.status === 'present';
                    const isAbsent = item.attendance?.status === 'absent';
                    const isPending = pendingChanges[item.student._id];
                    
                    return (
                      <motion.tr
                        key={item.student._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`border-b border-neutral-100 hover:bg-neutral-50 transition-colors ${
                          isPending ? 'bg-yellow-50' : ''
                        }`}
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <div className="font-semibold text-neutral-800">{item.student.name}</div>
                            {isPending && (
                              <span className="px-2 py-0.5 bg-orange-100 text-orange-700 text-xs font-medium rounded">
                                Unsaved
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="font-mono text-neutral-600">{item.student.studentId}</div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="text-neutral-600">{item.student.department?.name}</div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <button
                            onClick={() => toggleAttendance(item.student._id, 'present')}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                              isPresent
                                ? 'bg-green-100 text-green-600 border-2 border-green-200'
                                : 'bg-neutral-100 text-neutral-400 hover:bg-green-50 hover:text-green-600 border-2 border-transparent hover:border-green-200'
                            } cursor-pointer`}
                          >
                            <FaCheck className="text-sm" />
                          </button>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <button
                            onClick={() => toggleAttendance(item.student._id, 'absent')}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                              isAbsent
                                ? 'bg-red-100 text-red-600 border-2 border-red-200'
                                : 'bg-neutral-100 text-neutral-400 hover:bg-red-50 hover:text-red-600 border-2 border-transparent hover:border-red-200'
                            } cursor-pointer`}
                          >
                            <FaTimes className="text-sm" />
                          </button>
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Attendance;