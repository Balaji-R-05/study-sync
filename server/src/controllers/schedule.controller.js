import ScheduleTask from '../models/ScheduleTask.js';
import StudySession from '../models/StudySession.js';
import Exam from '../models/Exam.js';
import { generateScheduleWithGemini } from '../services/gemini.service.js';

// GET /api/schedule?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
export const getSchedule = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const query = { userId: req.user._id };

    if (startDate || endDate) {
      query.dueDate = {};
      if (startDate) query.dueDate.$gte = new Date(startDate);
      if (endDate) query.dueDate.$lte = new Date(new Date(endDate).setHours(23, 59, 59));
    }

    const tasks = await ScheduleTask.find(query)
      .populate('examId', 'title subject color')
      .sort({ dueDate: 1, order: 1 });

    res.json({ success: true, data: tasks });
  } catch (error) { next(error); }
};

// POST /api/schedule/generate
export const generateSchedule = async (req, res, next) => {
  try {
    const { examId, preferences } = req.body;

    const exam = await Exam.findOne({ _id: examId, userId: req.user._id });
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });

    // Delete old AI-generated tasks for this exam
    await ScheduleTask.deleteMany({ examId, userId: req.user._id, aiGenerated: true });

    // Generate with Gemini
    const tasks = await generateScheduleWithGemini(exam, req.user, preferences);

    // Bulk insert generated tasks
    const insertedTasks = await ScheduleTask.insertMany(
      tasks.map(t => ({ ...t, userId: req.user._id, examId, aiGenerated: true }))
    );

    // Mark exam as having a schedule
    await Exam.findByIdAndUpdate(examId, { scheduleGenerated: true });

    res.status(201).json({ success: true, data: insertedTasks, count: insertedTasks.length });
  } catch (error) { next(error); }
};

// PATCH /api/schedule/:taskId/complete
export const completeTask = async (req, res, next) => {
  try {
    const task = await ScheduleTask.findOneAndUpdate(
      { _id: req.params.taskId, userId: req.user._id },
      { status: 'completed', completedAt: new Date(), actualMinutes: req.body.actualMinutes },
      { new: true }
    );
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

    // Log study session
    if (req.body.actualMinutes > 0) {
      const sessionDate = new Date(task.dueDate);
      sessionDate.setHours(0, 0, 0, 0);
      await StudySession.create({
        userId: req.user._id,
        examId: task.examId,
        taskId: task._id,
        topicName: task.topicName,
        durationMinutes: req.body.actualMinutes,
        startedAt: new Date(),
        endedAt: new Date(),
        sessionDate
      });
    }

    res.json({ success: true, data: task });
  } catch (error) { next(error); }
};

// PATCH /api/schedule/:taskId/skip
export const skipTask = async (req, res, next) => {
  try {
    const task = await ScheduleTask.findOneAndUpdate(
      { _id: req.params.taskId, userId: req.user._id },
      { status: 'skipped' },
      { new: true }
    );
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, data: task });
  } catch (error) { next(error); }
};

// DELETE /api/schedule/:taskId
export const deleteTask = async (req, res, next) => {
  try {
    const task = await ScheduleTask.findOneAndDelete({ _id: req.params.taskId, userId: req.user._id });
    if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
    res.json({ success: true, message: 'Task deleted' });
  } catch (error) { next(error); }
};
