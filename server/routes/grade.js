import express from 'express';
import {
  addGrade,
  getGradesForStudent,
  deleteGrade,
} from '../controllers/gradeController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All grade routes are protected
router.use(authMiddleware);

// Add a new grade
router.route('/').post(addGrade);

// Get all grades for a student
router.route('/:studentId').get(getGradesForStudent);

// Delete a specific grade by its own ID
router.route('/:gradeId').delete(deleteGrade);

export default router;