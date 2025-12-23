import express from 'express';
import {
  createDepartment,
  getDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment
} from '../controllers/departmentController.js';
import authMiddleware from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes in this file are protected and for admins only
router.use(authMiddleware);

router.route('/')
  .post(createDepartment)
  .get(getDepartments);

router.route('/:id')
  .get(getDepartmentById)
  .put(updateDepartment)
  .delete(deleteDepartment);
 
export default router;