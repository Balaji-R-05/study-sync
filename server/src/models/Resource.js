import mongoose from 'mongoose';

const resourceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: { type: String, required: true, trim: true, maxlength: 300 },
  description: { type: String, maxlength: 1000 },
  type: {
    type: String,
    enum: ['pdf', 'link', 'note', 'video', 'code', 'file', 'other'],
    required: true
  },
  url: { type: String },
  filePath: { type: String },
  fileName: { type: String },
  fileSize: { type: Number },
  subject: { type: String, required: true, trim: true },
  topic: { type: String, trim: true },
  examId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exam',
    default: null
  },
  tags: [{ type: String, lowercase: true }],
  isFavorite: { type: Boolean, default: false },
  viewCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

resourceSchema.index({ userId: 1, subject: 1, topic: 1 });

export default mongoose.model('Resource', resourceSchema);
