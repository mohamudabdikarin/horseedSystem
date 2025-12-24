import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import User from '../models/User.js';

// @desc    Get attendance for a specific date
// @route   GET /api/attendance/date/:date
// @access  Private (Admin)
export const getAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.params;
    const { department } = req.query; // Optional department filter
    console.log('Fetching attendance for date:', date, 'department:', department);
    
    // Validate date parameter
    if (!date) {
      return res.status(400).json({ message: 'Date parameter is required' });
    }
    
    // Parse the date and set to start of day
    const targetDate = new Date(date);
    if (isNaN(targetDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format. Use YYYY-MM-DD' });
    }
    targetDate.setHours(0, 0, 0, 0);
    console.log('Target date:', targetDate);
    
    // Build query for students
    let studentQuery = { status: 'Active' };
    if (department) {
      studentQuery.department = department;
    }
    
    // Get all active students (optionally filtered by department)
    const students = await Student.find(studentQuery)
      .populate('department', 'name')
      .sort({ name: 1 });
    console.log('Found students:', students.length);
    
    // If no students found, return empty data
    if (students.length === 0) {
      return res.json({
        date: targetDate,
        attendanceData: [],
        totalStudents: 0,
        presentCount: 0,
        absentCount: 0
      });
    }
    
    // Get attendance records for this date
    const attendanceRecords = await Attendance.find({ date: targetDate })
      .populate('student', 'studentId name')
      .populate('markedBy', 'name');
    console.log('Found attendance records:', attendanceRecords.length);
    
    // Create a map for quick lookup
    const attendanceMap = {};
    attendanceRecords.forEach(record => {
      if (record.student && record.student._id) {
        attendanceMap[record.student._id.toString()] = record;
      }
    });
    
    // Combine student data with attendance status
    const attendanceData = students.map(student => ({
      student: {
        _id: student._id,
        studentId: student.studentId,
        name: student.name,
        department: student.department
      },
      attendance: attendanceMap[student._id.toString()] || null
    }));
    
    const presentCount = attendanceRecords.filter(r => r.status === 'present').length;
    const absentCount = attendanceRecords.filter(r => r.status === 'absent').length;
    
    res.json({
      date: targetDate,
      attendanceData,
      totalStudents: students.length,
      presentCount,
      absentCount
    });
    
  } catch (error) {
    console.error('Get Attendance Error:', error);
    res.status(500).json({ 
      message: 'Failed to fetch attendance data', 
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// @desc    Mark bulk attendance
// @route   POST /api/attendance/bulk-mark
// @access  Private (Admin)
export const markBulkAttendance = async (req, res) => {
  try {
    const { attendanceRecords, date } = req.body; // Array of {studentId, status}
    const markedBy = req.user.id;
    
    if (!attendanceRecords || !Array.isArray(attendanceRecords)) {
      return res.status(400).json({ message: 'Attendance records array is required' });
    }
    
    // Parse the date and set to start of day
    const targetDate = new Date(date || new Date());
    targetDate.setHours(0, 0, 0, 0);
    
    const results = [];
    const errors = [];
    
    for (const record of attendanceRecords) {
      try {
        const { studentId, status } = record;
        
        if (!studentId || !status || !['present', 'absent'].includes(status)) {
          errors.push({ studentId, error: 'Invalid student ID or status' });
          continue;
        }
        
        // Check if student exists and is active
        const student = await Student.findById(studentId);
        if (!student || student.status !== 'Active') {
          errors.push({ studentId, error: 'Student not found or not active' });
          continue;
        }
        
        // Use upsert to create or update attendance record
        const attendance = await Attendance.findOneAndUpdate(
          { student: studentId, date: targetDate },
          {
            status,
            markedBy,
            markedAt: new Date()
          },
          { 
            upsert: true, 
            new: true,
            runValidators: true
          }
        ).populate('student', 'studentId name');
        
        results.push(attendance);
      } catch (error) {
        errors.push({ studentId: record.studentId, error: error.message });
      }
    }
    
    res.json({
      message: `Bulk attendance completed. ${results.length} successful, ${errors.length} errors.`,
      results,
      errors
    });
    
  } catch (error) {
    console.error('Bulk Mark Attendance Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Mark attendance for a student
// @route   POST /api/attendance/mark
// @access  Private (Admin)
export const markAttendance = async (req, res) => {
  try {
    const { studentId, status, date, notes } = req.body;
    const markedBy = req.user.id;
    
    if (!studentId || !status || !['present', 'absent'].includes(status)) {
      return res.status(400).json({ message: 'Student ID and valid status are required' });
    }
    
    // Parse the date and set to start of day
    const targetDate = new Date(date || new Date());
    targetDate.setHours(0, 0, 0, 0);
    
    // Check if student exists and is active
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    if (student.status !== 'Active') {
      return res.status(400).json({ message: 'Can only mark attendance for active students' });
    }
    
    // Use upsert to create or update attendance record
    const attendance = await Attendance.findOneAndUpdate(
      { student: studentId, date: targetDate },
      {
        status,
        markedBy,
        markedAt: new Date(),
        notes: notes || ''
      },
      { 
        upsert: true, 
        new: true,
        runValidators: true
      }
    ).populate('student', 'studentId name')
     .populate('markedBy', 'name');
    
    res.json({
      message: `Attendance marked as ${status}`,
      attendance
    });
    
  } catch (error) {
    console.error('Mark Attendance Error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Attendance already marked for this student today' });
    }
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get attendance statistics
// @route   GET /api/attendance/stats
// @access  Private (Admin)
export const getAttendanceStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    // Default to last 30 days if no dates provided
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    // Set time boundaries
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    
    // Get attendance records in date range
    const attendanceRecords = await Attendance.find({
      date: { $gte: start, $lte: end }
    }).populate('student', 'studentId name department');
    
    // Calculate statistics
    const totalRecords = attendanceRecords.length;
    const presentCount = attendanceRecords.filter(r => r.status === 'present').length;
    const absentCount = attendanceRecords.filter(r => r.status === 'absent').length;
    
    // Group by date
    const dailyStats = {};
    attendanceRecords.forEach(record => {
      const dateKey = record.date.toISOString().split('T')[0];
      if (!dailyStats[dateKey]) {
        dailyStats[dateKey] = { present: 0, absent: 0, total: 0 };
      }
      dailyStats[dateKey][record.status]++;
      dailyStats[dateKey].total++;
    });
    
    // Group by student
    const studentStats = {};
    attendanceRecords.forEach(record => {
      const studentId = record.student._id.toString();
      if (!studentStats[studentId]) {
        studentStats[studentId] = {
          student: record.student,
          present: 0,
          absent: 0,
          total: 0,
          attendanceRate: 0
        };
      }
      studentStats[studentId][record.status]++;
      studentStats[studentId].total++;
      studentStats[studentId].attendanceRate = 
        (studentStats[studentId].present / studentStats[studentId].total * 100).toFixed(1);
    });
    
    res.json({
      dateRange: { start, end },
      summary: {
        totalRecords,
        presentCount,
        absentCount,
        attendanceRate: totalRecords > 0 ? (presentCount / totalRecords * 100).toFixed(1) : 0
      },
      dailyStats,
      studentStats: Object.values(studentStats)
    });
    
  } catch (error) {
    console.error('Get Attendance Stats Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Get attendance history for a specific student
// @route   GET /api/attendance/student/:studentId
// @access  Private (Admin)
export const getStudentAttendanceHistory = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { startDate, endDate, limit = 50 } = req.query;
    
    // Build query
    const query = { student: studentId };
    
    if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        query.date.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }
    
    // Get attendance records
    const attendanceRecords = await Attendance.find(query)
      .populate('markedBy', 'name')
      .sort({ date: -1 })
      .limit(parseInt(limit));
    
    // Get student info
    const student = await Student.findById(studentId).populate('department', 'name');
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Calculate statistics
    const totalRecords = attendanceRecords.length;
    const presentCount = attendanceRecords.filter(r => r.status === 'present').length;
    const absentCount = attendanceRecords.filter(r => r.status === 'absent').length;
    
    res.json({
      student,
      attendanceRecords,
      statistics: {
        totalRecords,
        presentCount,
        absentCount,
        attendanceRate: totalRecords > 0 ? (presentCount / totalRecords * 100).toFixed(1) : 0
      }
    });
    
  } catch (error) {
    console.error('Get Student Attendance History Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// @desc    Delete attendance record
// @route   DELETE /api/attendance/:id
// @access  Private (Admin)
export const deleteAttendanceRecord = async (req, res) => {
  try {
    const { id } = req.params;
    
    const attendance = await Attendance.findById(id);
    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }
    
    await Attendance.findByIdAndDelete(id);
    
    res.json({ message: 'Attendance record deleted successfully' });
    
  } catch (error) {
    console.error('Delete Attendance Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};