import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { logAuthEvent } from '../middleware/auditLogger.js';

// Helper function to generate a JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.SESSION_TIMEOUT || '30d',
  });
};

/**
 * @desc    Register a new admin user
 * @route   POST /api/auth/register
 * @access  Public
 */
const registerUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Validate password strength
    if (!password || password.length < 8) {
      return res.status(400).json({ 
        message: 'Password must be at least 8 characters long' 
      });
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({ 
        message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character' 
      });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      await logAuthEvent('REGISTER_FAILED', email, false, 'User already exists', req.ip, req.get('User-Agent'));
      return res.status(400).json({ message: 'User already exists' });
    }

    // Check if this is the very first account to be created
    const isFirstAccount = (await User.countDocuments()) === 0;
    const role = isFirstAccount ? 'SuperAdmin' : 'Admin';

    const user = await User.create({
      email,
      password,
      role,
    });

    if (user) {
      await logAuthEvent('REGISTER_SUCCESS', email, true, null, req.ip, req.get('User-Agent'));
      
      res.status(201).json({
        _id: user._id,
        email: user.email,
        token: generateToken(user._id),
        role: user.role,
      });
    } else {
      await logAuthEvent('REGISTER_FAILED', email, false, 'Invalid user data', req.ip, req.get('User-Agent'));
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    await logAuthEvent('REGISTER_FAILED', email, false, error.message, req.ip, req.get('User-Agent'));
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

/**
 * @desc    Authenticate/login an admin user
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      await logAuthEvent('LOGIN_FAILED', email || 'unknown', false, 'Missing credentials', req.ip, req.get('User-Agent'));
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      await logAuthEvent('LOGIN_FAILED', email, false, 'User not found', req.ip, req.get('User-Agent'));
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Check if account is locked
    if (user.isLocked) {
      await logAuthEvent('LOGIN_FAILED', email, false, 'Account locked', req.ip, req.get('User-Agent'));
      return res.status(423).json({ 
        message: 'Account temporarily locked due to too many failed login attempts. Please try again later.' 
      });
    }

    // Check if account is active
    if (!user.isActive) {
      await logAuthEvent('LOGIN_FAILED', email, false, 'Account deactivated', req.ip, req.get('User-Agent'));
      return res.status(403).json({ message: 'Account has been deactivated' });
    }

    const isMatch = await user.comparePassword(password);

    if (isMatch) {
      // Reset login attempts on successful login
      await user.resetLoginAttempts();
      
      await logAuthEvent('LOGIN_SUCCESS', email, true, null, req.ip, req.get('User-Agent'));
      
      res.json({
        _id: user._id,
        email: user.email,
        token: generateToken(user._id),
        role: user.role,
      });
    } else {
      // Increment login attempts on failed login
      await user.incLoginAttempts();
      
      await logAuthEvent('LOGIN_FAILED', email, false, 'Invalid password', req.ip, req.get('User-Agent'));
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    await logAuthEvent('LOGIN_FAILED', email || 'unknown', false, error.message, req.ip, req.get('User-Agent'));
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

/**
 * @desc    Unified login for both admin and student
 * @route   POST /api/auth/unified-login
 * @access  Public
 */
const unifiedLogin = async (req, res) => {
  const { email, password, identifier } = req.body;
  
  // Support both old 'email' field and new 'identifier' field
  const loginIdentifier = identifier || email;

  try {
    if (!loginIdentifier || !password) {
      return res.status(400).json({ message: 'Please provide login credentials and password' });
    }

    // First, try to find an admin user by email
    const adminUser = await User.findOne({ email: loginIdentifier });

    if (adminUser) {
      const isMatch = await bcrypt.compare(password, adminUser.password);

      if (isMatch) {
        return res.json({
          token: generateToken(adminUser._id),
          role: adminUser.role,
          user: {
            id: adminUser._id,
            email: adminUser.email,
            role: adminUser.role,
          },
        });
      }
    }

    // If not found in admin, try to find a student by email OR studentId
    const Student = (await import('../models/Student.js')).default;
    
    // Try to find student by email first, then by studentId
    let student = await Student.findOne({ email: loginIdentifier }).select('+password').populate('department');
    
    if (!student) {
      // Try finding by studentId
      student = await Student.findOne({ studentId: loginIdentifier }).select('+password').populate('department');
    }

    if (student) {
      // Check if student has a password set
      if (!student.password) {
        return res.status(401).json({ message: 'Account not activated. Please contact administration to set your password.' });
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, student.password);

      if (isPasswordValid) {
        // Generate JWT token for student
        const token = jwt.sign(
          { 
            id: student._id, 
            studentId: student.studentId,
            role: 'student'
          },
          process.env.JWT_SECRET,
          { expiresIn: '7d' }
        );

        return res.status(200).json({
          token,
          role: 'student',
          user: {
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
      }
    }

    // If we reach here, credentials are invalid
    return res.status(401).json({ message: 'Invalid credentials. Please check your Student ID/Email and password.' });

  } catch (error) {
    console.error('Unified Login Error:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

export { registerUser, loginUser, unifiedLogin };