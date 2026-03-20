import mongoose from 'mongoose';

const scheduleTaskSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    required: true
  },
  topicName: { type: String, required: true },
  taskTitle: { type: String, required: true },
  description: { type: String },
  taskType: {
    type: String,
    enum: ['study', 'revision', 'practice', 'mock_test', 'rest'],
    default: 'study'
  },
  dueDate: { type: Date, required: true, index: true },
  startTime: { type: String },
  endTime: { type: String },
  estimatedMinutes: { type: Number, default: 60 },
  actualMinutes: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['pending', 'in_progress', 'completed', 'skipped'],
    default: 'pending'
  },
  completedAt: { type: Date, default: null },
  aiGenerated: { type: Boolean, default: false },
  order: { type: Number, default: 0 }
}, {
  timestamps: true
});

scheduleTaskSchema.index({ userId: 1, dueDate: 1, status: 1 });

export default mongoose.model('ScheduleTask', scheduleTaskSchema);
