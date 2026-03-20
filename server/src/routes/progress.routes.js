import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { getSummary, getHeatmap, getByExam } from '../controllers/progress.controller.js';

const router = Router();
router.use(protect);

router.get('/summary', getSummary);
router.get('/heatmap', getHeatmap);
router.get('/by-exam', getByExam);

export default router;
