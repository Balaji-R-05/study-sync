import Exam from '../models/Exam.js';
import ScheduleTask from '../models/ScheduleTask.js';
import StudySession from '../models/StudySession.js';
import CheckIn from '../models/CheckIn.js';

// GET /api/progress/summary
export const getSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // Get all exams
    const exams = await Exam.find({ userId });
    const totalTopics = exams.reduce((sum, e) => sum + e.topics.length, 0);
    const completedTopics = exams.reduce((sum, e) =>
      sum + e.topics.filter(t => t.status === 'completed').length, 0
    );

    // Study minutes this week
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const sessions = await StudySession.find({
      userId,
      sessionDate: { $gte: startOfWeek }
    });
    const studyMinutesThisWeek = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);

    // Completed tasks count
    const completedTasks = await ScheduleTask.countDocuments({ userId, status: 'completed' });
    const totalTasks = await ScheduleTask.countDocuments({ userId });

    res.json({
      success: true,
      data: {
        totalTopics,
        completedTopics,
        topicPercentage: totalTopics ? Math.round((completedTopics / totalTopics) * 100) : 0,
        studyMinutesThisWeek,
        totalStudyHours: Math.round(req.user.totalStudyMinutes / 60),
        streak: req.user.streak,
        completedTasks,
        totalTasks,
        examCount: exams.length
      }
    });
  } catch (error) { next(error); }
};

// GET /api/progress/heatmap?year=2024
export const getHeatmap = async (req, res, next) => {
  try {
    const year = parseInt(req.query.year) || new Date().getFullYear();
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59);

    const sessions = await StudySession.aggregate([
      {
        $match: {
          userId: req.user._id,
          sessionDate: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$sessionDate' } },
          totalMinutes: { $sum: '$durationMinutes' },
          sessionCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({ success: true, data: sessions });
  } catch (error) { next(error); }
};

// GET /api/progress/by-exam
export const getByExam = async (req, res, next) => {
  try {
    const exams = await Exam.find({ userId: req.user._id }).sort({ examDate: 1 });

    const examProgress = exams.map(exam => ({
      _id: exam._id,
      title: exam.title,
      subject: exam.subject,
      examDate: exam.examDate,
      color: exam.color,
      completionPercentage: exam.completionPercentage,
      readinessScore: exam.readinessScore,
      totalTopics: exam.topics.length,
      completedTopics: exam.topics.filter(t => t.status === 'completed').length,
      inProgressTopics: exam.topics.filter(t => t.status === 'in_progress').length,
      topics: exam.topics
    }));

    res.json({ success: true, data: examProgress });
  } catch (error) { next(error); }
};
