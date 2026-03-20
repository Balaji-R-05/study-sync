import { Router } from 'express';
import { protect } from '../middleware/auth.middleware.js';
import { 
  suggestTopics, 
  getStudyTip, 
  placementRoadmap,
  getInterviewQuestion,
  evaluateInterviewResponse
} from '../controllers/gemini.controller.js';

const router = Router();
router.use(protect);

router.post('/suggest-topics', suggestTopics);
router.post('/study-tip', getStudyTip);
router.post('/placement-roadmap', placementRoadmap);
router.post('/interview-question', getInterviewQuestion);
router.post('/evaluate-interview', evaluateInterviewResponse);

export default router;
