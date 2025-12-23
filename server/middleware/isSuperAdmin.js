// This middleware runs *after* authMiddleware
const isSuperAdmin = (req, res, next) => {
  // authMiddleware should have attached req.user
  if (req.user && req.user.role === 'SuperAdmin') {
    next(); // User is a SuperAdmin, proceed
  } else {
    // User is either not logged in correctly or is just a regular Admin
    res.status(403).json({ message: 'Forbidden: SuperAdmin access required' });
  }
};

export default isSuperAdmin;