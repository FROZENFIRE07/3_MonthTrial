import { Router } from 'express';
import {
  getDashboardStats,
  getAttendanceTrend,
  getMarksDistribution,
  getSubjectPerformance,
  getInsights,
  getTopPerformers,
} from '../controllers/analyticsController.js';
import { protect, adminOnly } from '../middleware/index.js';

const router = Router();

router.use(protect);
router.use(adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/attendance-trend', getAttendanceTrend);
router.get('/marks-distribution', getMarksDistribution);
router.get('/subject-performance', getSubjectPerformance);
router.get('/insights', getInsights);
router.get('/top-performers', getTopPerformers);

export default router;
