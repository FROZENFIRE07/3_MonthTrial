import { Router } from 'express';
import {
  getTests,
  getTest,
  createTest,
  updateTest,
  deleteTest,
  enterMarks,
  getTestResults,
} from '../controllers/testController.js';
import { protect, adminOnly } from '../middleware/index.js';

const router = Router();

router.use(protect);

router.route('/')
  .get(getTests)
  .post(adminOnly, createTest);

router.route('/:id')
  .get(getTest)
  .put(adminOnly, updateTest)
  .delete(adminOnly, deleteTest);

router.post('/:id/marks', adminOnly, enterMarks);
router.get('/:id/results', getTestResults);

export default router;
