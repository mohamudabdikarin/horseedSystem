import User from '../models/User.js';
import Student from '../models/Student.js';

/**
 * @desc    Create a new admin account
 * @route   POST /api/admin/create-admin
 * @access  Private (SuperAdmin only)
 */
const createAdmin = async (req, res) => {
  const { email, password, role = 'Admin' } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }
  
  // Validate role
  if (!['Admin', 'SuperAdmin', 'AttendanceManager'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role specified' });
  }
  
  try {
    // Check if email exists in User collection
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }
    
    // Check if email exists in Student collection
    const studentExists = await Student.findOne({ email });
    if (studentExists) {
      return res.status(400).json({ message: 'This email is already registered to a student' });
    }
    
    const user = await User.create({ email, password, role });
    if (user) {
      res.status(201).json({ _id: user._id, email: user.email, role: user.role });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

/**
 * @desc    Get all user accounts
 * @route   GET /api/admin/users
 * @access  Private (SuperAdmin only)
 */
const getUsers = async (req, res) => {
  try {
    // Find all users and exclude their passwords
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

/**
 * @desc    Update another user's account
 * @route   PUT /api/admin/users/:id
 * @access  Private (SuperAdmin only)
 */
const updateUser = async (req, res) => {
  const { email, password, role } = req.body;
  const { id } = req.params;

  try {
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent a SuperAdmin from accidentally demoting themselves
    if (user.role === 'SuperAdmin' && req.user._id.equals(user._id) && role === 'Admin') {
      return res.status(400).json({ message: 'Cannot change your own SuperAdmin role' });
    }
    
    // Check if new email is taken
    if (email) {
      const emailExists = await User.findOne({ email, _id: { $ne: id } });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already in use by another admin' });
      }
      
      // Check if email exists in Student collection
      const studentExists = await Student.findOne({ email });
      if (studentExists) {
        return res.status(400).json({ message: 'This email is already registered to a student' });
      }
      
      user.email = email;
    }

    if (role) user.role = role;

    // Reset password if provided
    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
      }
      user.password = password; // Pre-save hook will hash it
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

/**
 * @desc    Delete a user account
 * @route   DELETE /api/admin/users/:id
 * @access  Private (SuperAdmin only)
 */
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Critical safety check: Prevent SuperAdmin from deleting their own account
    if (req.user._id.equals(user._id)) {
      return res.status(400).json({ message: 'You cannot delete your own SuperAdmin account' });
    }

    await User.deleteOne({ _id: req.params.id });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

export { createAdmin, getUsers, updateUser, deleteUser };