import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { getSchedule, generateSchedule, completeTask, skipTask, deleteTask } from '../controllers/schedule.controller.js';

const router = Router();
router.use(protect);

router.get('/', getSchedule);
router.post('/generate', generateSchedule);
router.patch('/:taskId/complete', completeTask);
router.patch('/:taskId/skip', skipTask);
router.delete('/:taskId', deleteTask);

export default router;
