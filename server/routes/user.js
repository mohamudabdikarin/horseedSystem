import express from 'express';
import { getMyProfile, updateMyProfile } from '../controllers/userController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes here are protected by authMiddleware
router.use(authMiddleware);

// Routes for /api/users/me
router.route('/me')
  .get(getMyProfile)     // GET /api/users/me
  .put(updateMyProfile);  // PUT /api/users/me

export default router;