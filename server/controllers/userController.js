import User from '../models/User.js';

/**
 * @desc    Get the current logged-in user's profile
 * @route   GET /api/users/me
 * @access  Private
 */
const getMyProfile = async (req, res) => {
  // req.user is attached by authMiddleware and has the full user document
  // req.userType indicates if it's 'admin' or 'student'
  
  if (req.userType === 'student') {
    // For students, return student-specific data
    const user = {
      _id: req.user._id,
      studentId: req.user.studentId,
      name: req.user.name,
      email: req.user.email,
      batch: req.user.batch,
      department: req.user.department,
      status: req.user.status,
      role: 'student',
      createdAt: req.user.createdAt,
    };
    return res.json(user);
  } else {
    // For admin users, return admin-specific data
    const user = {
      _id: req.user._id,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt,
    };
    return res.json(user);
  }
};

/**
 * @desc    Update the current logged-in user's profile
 * @route   PUT /api/users/me
 * @access  Private
 */
const updateMyProfile = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update email if provided
    if (email) {
      // Check if email is already taken by someone else
      const emailExists = await User.findOne({ email, _id: { $ne: user._id } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      user.email = email;
    }

    // Update password if provided
    if (password) {
      if (password.length < 4) {
        return res.status(400).json({ message: 'Password must be at least 4 digits' });
      }
      // The pre-save hook in User.js will automatically hash this
      user.password = password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      email: updatedUser.email,
      role: updatedUser.role,
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

export { getMyProfile, updateMyProfile };