import { Router } from 'express';
import {
  getBatches,
  getBatch,
  createBatch,
  updateBatch,
  deleteBatch,
} from '../controllers/batchController.js';
import { protect, adminOnly } from '../middleware/index.js';

const router = Router();

router.use(protect);

router.route('/')
  .get(getBatches)
  .post(adminOnly, createBatch);

router.route('/:id')
  .get(getBatch)
  .put(adminOnly, updateBatch)
  .delete(adminOnly, deleteBatch);

export default router;
