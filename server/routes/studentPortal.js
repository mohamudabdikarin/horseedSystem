import express from 'express';
import { studentLogin, getStudentProfile, changeStudentPassword } from '../controllers/studentAuthController.js';
import { generateCertificate } from '../controllers/verifyController.js';
import { generateStudentTranscript } from '../controllers/transcriptController.js';
import studentAuthMiddleware from '../middleware/studentAuthMiddleware.js';
import Grade from '../models/Grade.js';

const router = express.Router();

// Public route - Student Login
router.post('/login', studentLogin);

// Protected routes - Require student authentication
router.get('/profile', studentAuthMiddleware, getStudentProfile);
router.put('/change-password', studentAuthMiddleware, changeStudentPassword);

// Get student's own certificate (using their certificateCode from token)
router.get('/my-certificate', studentAuthMiddleware, async (req, res, next) => {
  try {
    const student = await req.user;
    // Get the student's certificate code from their profile
    const studentDoc = await (await import('../models/Student.js')).default.findById(student.id);
    if (!studentDoc || !studentDoc.certificateCode) {
      return res.status(404).json({ message: 'Certificate not available yet' });
    }
    // Set the code param and call the existing certificate generator
    req.params.code = studentDoc.certificateCode;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
}, generateCertificate);

// Get student's own transcript
router.get('/my-transcript', studentAuthMiddleware, generateStudentTranscript);

// Get student's grades
router.get('/my-grades', studentAuthMiddleware, async (req, res) => {
  try {
    const grades = await Grade.find({ student: req.user.id }).populate('course');
    res.status(200).json({ grades });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// Get student's attendance
router.get('/my-attendance', studentAuthMiddleware, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const studentId = req.user.id;
    
    // Default to last 30 days if no dates provided
    const end = endDate ? new Date(endDate) : new Date();
    const start = startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    // Set time boundaries
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    
    // Import Attendance model
    const Attendance = (await import('../models/Attendance.js')).default;
    
    // Get attendance records for this student in date range
    const attendanceRecords = await Attendance.find({
      student: studentId,
      date: { $gte: start, $lte: end }
    }).populate('markedBy', 'name').sort({ date: -1 });
    
    // Calculate statistics
    const totalDays = attendanceRecords.length;
    const presentDays = attendanceRecords.filter(record => record.status === 'present').length;
    const absentDays = attendanceRecords.filter(record => record.status === 'absent').length;
    const attendanceRate = totalDays > 0 ? ((presentDays / totalDays) * 100).toFixed(1) : 0;
    
    res.status(200).json({
      attendanceRecords,
      statistics: {
        totalDays,
        presentDays,
        absentDays,
        attendanceRate: parseFloat(attendanceRate)
      },
      dateRange: { start, end }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

export default router;
