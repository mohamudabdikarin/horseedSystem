import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Student from '../models/Student.js';

const authMiddleware = async (req, res, next) => {
  let token;

  // Check for the token in the Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header (e.g., "Bearer <token>")
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // First try to find as admin user
      let user = await User.findById(decoded.id).select('-password');
      
      if (user) {
        req.user = user;
        req.userType = 'admin';
      } else {
        // If not found as admin, try to find as student
        user = await Student.findById(decoded.id).select('-password').populate('department');
        
        if (user) {
          req.user = user;
          req.userType = 'student';
        } else {
          return res.status(401).json({ message: 'Not authorized, user not found' });
        }
      }

      next(); // Move to the next middleware/controller
    } catch (error) {
      console.error('Token verification failed:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

export default authMiddleware;