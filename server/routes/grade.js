import express from 'express';
import {
  addGrade,
  getGradesForStudent,
  updateGrade,
  deleteGrade,
  bulkImportGrades,
} from '../controllers/gradeController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All grade routes are protected
router.use(authMiddleware);

// Bulk import grades
router.route('/bulk-import').post(bulkImportGrades);

// Add a new grade
router.route('/').post(addGrade);

// Get all grades for a student
router.route('/:studentId').get(getGradesForStudent);

// Update and delete a specific grade by its own ID
router.route('/:gradeId')
  .put(updateGrade)
  .delete(deleteGrade);

export default router;