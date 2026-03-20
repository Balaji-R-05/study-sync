// Schedule service — additional helpers for schedule management
// Main generation logic lives in gemini.service.js

import ScheduleTask from '../models/ScheduleTask.js';

export const getTasksForDateRange = async (userId, startDate, endDate) => {
  const query = { userId };
  if (startDate || endDate) {
    query.dueDate = {};
    if (startDate) query.dueDate.$gte = new Date(startDate);
    if (endDate) query.dueDate.$lte = new Date(new Date(endDate).setHours(23, 59, 59));
  }
  return ScheduleTask.find(query)
    .populate('examId', 'title subject color')
    .sort({ dueDate: 1, order: 1 });
};
