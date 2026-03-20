import * as geminiService from '../services/gemini.service.js';

export const suggestTopics = async (req, res, next) => {
  try {
    const { subject, examType } = req.body;
    if (!subject) return res.status(400).json({ success: false, message: 'subject is required' });

    const data = await geminiService.suggestTopics(subject, examType || 'university');
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getStudyTip = async (req, res, next) => {
  try {
    const { topicName, subject } = req.body;
    const tip = await geminiService.getStudyTip(topicName, subject);
    res.json({ success: true, data: { tip } });
  } catch (error) { next(error); }
};

export const placementRoadmap = async (req, res, next) => {
  try {
    const { targetRole, timeline } = req.body;
    const data = await geminiService.generatePlacementRoadmap(
      targetRole || 'Software Engineer',
      timeline || '3 months'
    );
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const getInterviewQuestion = async (req, res, next) => {
  try {
    const { role, category } = req.body;
    const data = await geminiService.generateInterviewQuestion(
      role || 'Software Engineer',
      category || 'Technical'
    );
    res.json({ success: true, data });
  } catch (error) { next(error); }
};

export const evaluateInterviewResponse = async (req, res, next) => {
  try {
    const { question, response, focus } = req.body;
    if (!question || !response) {
      return res.status(400).json({ success: false, message: 'Question and response are required' });
    }
    const data = await geminiService.evaluateInterviewResponse(question, response, focus || []);
    res.json({ success: true, data });
  } catch (error) { next(error); }
};
