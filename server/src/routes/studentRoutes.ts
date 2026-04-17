import { Router } from 'express';
import {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getStudentPerformance,
  getMyPerformance,
} from '../controllers/studentController.js';
import { protect, adminOnly } from '../middleware/index.js';

const router = Router();

// All routes require authentication
router.use(protect);

// Student's own data endpoint (must be before :id routes)
router.get('/me/performance', getMyPerformance);

// Admin only routes
router.route('/')
  .get(adminOnly, getStudents)
  .post(adminOnly, createStudent);

router.route('/:id')
  .get(adminOnly, getStudent)
  .put(adminOnly, updateStudent)
  .delete(adminOnly, deleteStudent);

router.get('/:id/performance', adminOnly, getStudentPerformance);

export default router;
