import express from 'express';
import {
  getAttendanceByDate,
  markAttendance,
  markBulkAttendance,
  getAttendanceStats,
  getStudentAttendanceHistory,
  deleteAttendanceRecord
} from '../controllers/attendanceController.js';
import attendanceAuthMiddleware from '../middleware/attendanceAuthMiddleware.js';
import Student from '../models/Student.js';

const router = express.Router();

// All routes require attendance management authentication
router.use(attendanceAuthMiddleware);

// Get attendance for a specific date
router.get('/date/:date', getAttendanceByDate);

// Debug endpoint to check students
router.get('/debug/students', async (req, res) => {
  try {
    const students = await Student.find({ status: 'Active' }).populate('department', 'name');
    res.json({
      message: 'Debug: Active students',
      count: students.length,
      students: students.slice(0, 5) // Return first 5 for debugging
    });
  } catch (error) {
    res.status(500).json({ message: 'Debug error', error: error.message });
  }
});

// Mark attendance
router.post('/mark', markAttendance);

// Mark bulk attendance
router.post('/bulk-mark', markBulkAttendance);

// Get attendance statistics
router.get('/stats', getAttendanceStats);

// Get student attendance history
router.get('/student/:studentId', getStudentAttendanceHistory);

// Delete attendance record
router.delete('/:id', deleteAttendanceRecord);

export default router;