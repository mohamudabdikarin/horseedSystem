import express from 'express';
import {
  createCourse,
  getCourses,
  updateCourse,
  deleteCourse,
} from '../controllers/courseController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes in this file are protected and for admins only
router.use(authMiddleware);

router.route('/')
  .post(createCourse)
  .get(getCourses);

router.route('/:id')
  .put(updateCourse)
  .delete(deleteCourse);

export default router;