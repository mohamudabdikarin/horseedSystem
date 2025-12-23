import express from 'express';
import {
  createAdmin,
  getUsers,
  updateUser,
  deleteUser
} from '../controllers/adminController.js';
import authMiddleware from '../middleware/authMiddleware.js';
import isSuperAdmin from '../middleware/isSuperAdmin.js';

const router = express.Router();

// All routes in this file are protected by BOTH middlewares
router.use(authMiddleware);
router.use(isSuperAdmin);

// Route for creating admins
router.post('/create-admin', createAdmin);

// Routes for managing all users
router.route('/users')
  .get(getUsers);    // GET /api/admin/users

router.route('/users/:id')
  .put(updateUser)     // PUT /api/admin/users/:id
  .delete(deleteUser);  // DELETE /api/admin/users/:id

export default router;