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

const router = express.Router();

// All routes require attendance management authentication
router.use(attendanceAuthMiddleware);

// Get attendance for a specific date
router.get('/date/:date', getAttendanceByDate);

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