import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const attendanceAuthMiddleware = async (req, res, next) => {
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

      // Get user from the token's ID and attach to request
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      // Check if user has permission for attendance management
      if (!['Admin', 'SuperAdmin', 'AttendanceManager'].includes(req.user.role)) {
        return res.status(403).json({ message: 'Access denied. Insufficient permissions for attendance management.' });
      }

      next(); // Move to the next middleware/controller
    } catch (error) {
      console.error('Token verification failed:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

export default attendanceAuthMiddleware;