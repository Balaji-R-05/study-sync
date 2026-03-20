import CheckIn from '../models/CheckIn.js';
import Exam from '../models/Exam.js';
import { analyzeCheckIn } from '../services/gemini.service.js';
import { getISOWeek, getYear } from 'date-fns';

// GET /api/checkins
export const getCheckIns = async (req, res, next) => {
  try {
    const checkins = await CheckIn.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: checkins });
  } catch (error) { next(error); }
};

// GET /api/checkins/latest
export const getLatestCheckIn = async (req, res, next) => {
  try {
    const checkin = await CheckIn.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, data: checkin });
  } catch (error) { next(error); }
};

// POST /api/checkins
export const createCheckIn = async (req, res, next) => {
  try {
    const { topicRatings, overallMood } = req.body;
    const now = new Date();
    const weekNumber = getISOWeek(now);
    const year = getYear(now);

    // Get upcoming exams for AI context
    const upcomingExams = await Exam.find({
      userId: req.user._id,
      examDate: { $gte: now }
    }).sort({ examDate: 1 });

    // Call Gemini for analysis
    let aiResult = { insight: '', priorityTopics: [], suggestion: '', readinessScore: 0 };
    try {
      aiResult = await analyzeCheckIn({ topicRatings, overallMood }, upcomingExams);
    } catch (aiError) {
      console.error('Gemini analysis failed:', aiError.message);
      // Continue without AI — don't block check-in creation
    }

    const checkin = await CheckIn.findOneAndUpdate(
      { userId: req.user._id, year, weekNumber },
      {
        topicRatings,
        overallMood,
        aiInsight: aiResult.insight || aiResult.suggestion || '',
        priorityTopics: aiResult.priorityTopics || []
      },
      { upsert: true, new: true, runValidators: true }
    );

    res.status(201).json({ success: true, data: { ...checkin.toObject(), readinessScore: aiResult.readinessScore } });
  } catch (error) { next(error); }
};
