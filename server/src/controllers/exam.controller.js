import Exam from '../models/Exam.js';

// GET /api/exams
export const getExams = async (req, res, next) => {
  try {
    const exams = await Exam.find({ userId: req.user._id }).sort({ examDate: 1 });
    res.json({ success: true, data: exams });
  } catch (error) { next(error); }
};

// POST /api/exams
export const createExam = async (req, res, next) => {
  try {
    const exam = await Exam.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ success: true, data: exam });
  } catch (error) { next(error); }
};

// GET /api/exams/:id
export const getExam = async (req, res, next) => {
  try {
    const exam = await Exam.findOne({ _id: req.params.id, userId: req.user._id });
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, data: exam });
  } catch (error) { next(error); }
};

// PUT /api/exams/:id
export const updateExam = async (req, res, next) => {
  try {
    const exam = await Exam.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, data: exam });
  } catch (error) { next(error); }
};

// PATCH /api/exams/:examId/topics/:topicId
export const updateTopic = async (req, res, next) => {
  try {
    const exam = await Exam.findOne({ _id: req.params.examId, userId: req.user._id });
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });

    const topic = exam.topics.id(req.params.topicId);
    if (!topic) return res.status(404).json({ success: false, message: 'Topic not found' });

    Object.assign(topic, req.body);
    await exam.save();
    res.json({ success: true, data: exam });
  } catch (error) { next(error); }
};

// DELETE /api/exams/:id
export const deleteExam = async (req, res, next) => {
  try {
    const exam = await Exam.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, message: 'Exam deleted' });
  } catch (error) { next(error); }
};
