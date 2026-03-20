import mongoose from 'mongoose';

const topicSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  estimatedHours: { type: Number, default: 2 },
  completedHours: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed'],
    default: 'not_started'
  },
  confidenceScore: { type: Number, min: 0, max: 5, default: 0 },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  resources: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Resource' }]
});

const examSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: [true, 'Exam title is required'],
    trim: true,
    maxlength: 200
  },
  subject: { type: String, required: true, trim: true },
  examDate: { type: Date, required: [true, 'Exam date is required'] },
  examType: {
    type: String,
    enum: ['university', 'placement', 'certification', 'competitive', 'other'],
    default: 'university'
  },
  topics: [topicSchema],
  totalEstimatedHours: { type: Number, default: 0 },
  completionPercentage: { type: Number, default: 0, min: 0, max: 100 },
  readinessScore: { type: Number, default: 0, min: 0, max: 100 },
  scheduleGenerated: { type: Boolean, default: false },
  notes: { type: String, maxlength: 1000 },
  color: { type: String, default: '#0891B2' }
}, {
  timestamps: true
});

// Auto-compute completion percentage before save
examSchema.pre('save', function(next) {
  if (this.topics && this.topics.length > 0) {
    const completed = this.topics.filter(t => t.status === 'completed').length;
    this.completionPercentage = Math.round((completed / this.topics.length) * 100);
    this.totalEstimatedHours = this.topics.reduce((sum, t) => sum + t.estimatedHours, 0);
  }
  next();
});

export default mongoose.model('Exam', examSchema);
