import { Router } from 'express';
import {
  getAttendance,
  markAttendance,
  getDefaulters,
  getAttendanceStats,
} from '../controllers/attendanceController.js';
import { protect, adminOnly } from '../middleware/index.js';

const router = Router();

router.use(protect);

router.get('/', getAttendance);
router.post('/mark', adminOnly, markAttendance);
router.get('/defaulters', adminOnly, getDefaulters);
router.get('/stats', getAttendanceStats);

export default router;
