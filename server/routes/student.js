import express from 'express';
import {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  setStudentPassword,
} from '../controllers/studentController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All student routes are protected
router.use(authMiddleware);

router.route('/')
  .post(createStudent)
  .get(getStudents);

// More specific routes must come BEFORE generic /:id routes
router.put('/:id/generate-password', setStudentPassword);

router.route('/:id')
  .get(getStudentById)
  .put(updateStudent)
  .delete(deleteStudent);

export default router;