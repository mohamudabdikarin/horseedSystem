import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Student from '../models/Student.js';

// --- Student Login ---
const studentLogin = async (req, res) => {
  try {
    const { studentId, password } = req.body;

    if (!studentId || !password) {
      return res.status(400).json({ message: 'Please provide Student ID and password' });
    }

    // Find student and include password field
    const student = await Student.findOne({ studentId }).select('+password').populate('department');

    if (!student) {
      return res.status(401).json({ message: 'Invalid Student ID or password' });
    }

    // Check if student has a password set
    if (!student.password) {
      return res.status(401).json({ message: 'Account not activated. Please contact administration.' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, student.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid Student ID or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        id: student._id, 
        studentId: student.studentId,
        role: 'student'
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      student: {
        id: student._id,
        studentId: student.studentId,
        name: student.name,
        batch: student.batch,
        department: student.department,
        status: student.status,
        certificateCode: student.certificateCode,
        graduationDate: student.graduationDate,
        email: student.email,
        phone: student.phone,
      },
    });
  } catch (error) {
    console.error('Student Login Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// --- Get Student Profile ---
const getStudentProfile = async (req, res) => {
  try {
    // req.user is set by the auth middleware
    const student = await Student.findById(req.user.id).populate('department');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.status(200).json({
      student: {
        id: student._id,
        studentId: student.studentId,
        name: student.name,
        batch: student.batch,
        department: student.department,
        status: student.status,
        certificateCode: student.certificateCode,
        graduationDate: student.graduationDate,
        email: student.email,
        phone: student.phone,
      },
    });
  } catch (error) {
    console.error('Get Student Profile Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// --- Change Student Password ---
const changeStudentPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Please provide current and new password' });
    }

    if (newPassword.length < 4) {
      return res.status(400).json({ message: 'New password must be at least 4 characters' });
    }

    const student = await Student.findById(req.user.id).select('+password');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, student.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    student.password = hashedPassword;
    await student.save();

    res.status(200).json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change Password Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

export { studentLogin, getStudentProfile, changeStudentPassword };
