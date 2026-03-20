import mongoose from 'mongoose';

const studySessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'ScheduleTask' },
  topicName: { type: String },
  durationMinutes: { type: Number, required: true, min: 1 },
  startedAt: { type: Date, required: true },
  endedAt: { type: Date, required: true },
  sessionDate: { type: Date, required: true },
  sessionType: {
    type: String,
    enum: ['pomodoro', 'free', 'timed'],
    default: 'free'
  }
}, {
  timestamps: true
});

studySessionSchema.index({ userId: 1, sessionDate: 1 });

export default mongoose.model('StudySession', studySessionSchema);
