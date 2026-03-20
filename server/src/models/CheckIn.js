import mongoose from 'mongoose';

const topicRatingSchema = new mongoose.Schema({
  topicName: { type: String, required: true },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
  confidenceScore: { type: Number, min: 1, max: 5, required: true },
  notes: { type: String, maxlength: 500 }
}, { _id: false });

const checkInSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  weekNumber: { type: Number },
  year: { type: Number },
  topicRatings: [topicRatingSchema],
  overallMood: {
    type: String,
    enum: ['Stressed', 'Worried', 'Neutral', 'Confident', 'Excited'],
    default: 'Neutral'
  },
  aiInsight: { type: String },
  priorityTopics: [{ type: String }]
}, {
  timestamps: true
});

checkInSchema.index({ userId: 1, year: 1, weekNumber: 1 }, { unique: true });

export default mongoose.model('CheckIn', checkInSchema);
