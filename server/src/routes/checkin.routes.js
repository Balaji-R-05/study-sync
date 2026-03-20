import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { getCheckIns, getLatestCheckIn, createCheckIn } from '../controllers/checkin.controller.js';

const router = Router();
router.use(protect);

router.get('/', getCheckIns);
router.get('/latest', getLatestCheckIn);
router.post('/', createCheckIn);

export default router;
