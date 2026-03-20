import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { getExams, createExam, getExam, updateExam, updateTopic, deleteExam } from '../controllers/exam.controller.js';

const router = Router();
router.use(protect);

router.route('/').get(getExams).post(createExam);
router.route('/:id').get(getExam).put(updateExam).delete(deleteExam);
router.patch('/:examId/topics/:topicId', updateTopic);

export default router;
