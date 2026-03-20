import { getModel } from '../config/gemini.js';
import { differenceInDays, format, addDays } from 'date-fns';

const parseGeminiJSON = (text) => {
  try {
    // Attempt to find the first '{' and last '}' to extract JSON from conversational text
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start === -1 || end === -1) throw new Error('No JSON object found in response');
    
    const clean = text.substring(start, end + 1).trim();
    return JSON.parse(clean);
  } catch (err) {
    console.error('❌ Gemini JSON Parse Error:', err.message);
    console.debug('Raw Gemini Text:', text);
    return null;
  }
};

/**
 * Generate a full study schedule for an exam
 */
export const generateScheduleWithGemini = async (exam, user, preferences = {}) => {
  const model = getModel();
  const today = new Date();
  const daysUntilExam = differenceInDays(new Date(exam.examDate), today);
  const studyHoursPerDay = preferences.studyHoursPerDay || user.preferences?.studyHoursPerDay || 4;
  const weekendStudy = preferences.weekendStudy ?? user.preferences?.weekendStudy ?? true;

  const topicsText = exam.topics.map((t, i) =>
    `${i + 1}. ${t.name} (estimated ${t.estimatedHours}h, priority: ${t.priority})`
  ).join('\n');

  const prompt = `
You are an expert academic study planner. Generate a structured daily study schedule.

EXAM DETAILS:
- Subject: ${exam.subject}
- Exam Title: ${exam.title}
- Exam Date: ${format(new Date(exam.examDate), 'yyyy-MM-dd')}
- Days until exam: ${daysUntilExam}
- Topics to cover:
${topicsText}

STUDENT PREFERENCES:
- Study hours per day: ${studyHoursPerDay}
- Weekend study: ${weekendStudy}
- Preferred time: ${user.preferences?.preferredStudyTime || 'morning'}

RULES:
1. Allocate more time to high-priority topics
2. Include revision sessions in the last 20% of days
3. Add a mock test task 2 days before exam
4. Keep task duration between 45-120 minutes
5. Day before exam: only light revision, no new topics
6. Distribute topics across days logically (related topics together)

OUTPUT FORMAT (respond ONLY with valid JSON, no markdown):
{
  "tasks": [
    {
      "topicName": "string",
      "taskTitle": "string (action-oriented, e.g. 'Study Binary Trees')",
      "description": "string (what exactly to do in this session)",
      "taskType": "study|revision|practice|mock_test|rest",
      "dueDate": "YYYY-MM-DD",
      "startTime": "HH:MM",
      "endTime": "HH:MM",
      "estimatedMinutes": number,
      "order": number
    }
  ]
}

Generate tasks from ${format(today, 'yyyy-MM-dd')} to ${format(new Date(exam.examDate), 'yyyy-MM-dd')}.
Only output the JSON object, nothing else.
`;

  let parsed;
  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    parsed = parseGeminiJSON(text);
  } catch (error) {
    console.error('❌ Gemini generateScheduleWithGemini failed:', error.message);
    console.warn('Using detailed fallback schedule.');
    parsed = {
      tasks: [
        { topicName: exam.topics[0]?.name || 'Introduction', taskTitle: 'Fundamentals & Setup', description: 'Review basic concepts and set up your study environment.', taskType: 'study', dueDate: format(new Date(), 'yyyy-MM-dd'), startTime: '09:00', endTime: '11:00', estimatedMinutes: 120, order: 1 },
        { topicName: exam.topics[1]?.name || 'Core Concepts', taskTitle: 'Deep Dive into Core Topics', description: 'Focus on the most important weightage chapters.', taskType: 'study', dueDate: format(addDays(new Date(), 1), 'yyyy-MM-dd'), startTime: '10:00', endTime: '13:00', estimatedMinutes: 180, order: 2 },
        { topicName: 'Practice', taskTitle: 'Previous Year Questions', description: 'Solve last 3 years of exam papers.', taskType: 'practice', dueDate: format(addDays(new Date(), 2), 'yyyy-MM-dd'), startTime: '14:00', endTime: '16:00', estimatedMinutes: 120, order: 3 },
        { topicName: 'Revision', taskTitle: 'Quick Revision Session', description: 'Flashcards and summary notes review.', taskType: 'revision', dueDate: format(addDays(new Date(), 3), 'yyyy-MM-dd'), startTime: '19:00', endTime: '20:30', estimatedMinutes: 90, order: 4 }
      ]
    };
  }

  if (!parsed || !parsed.tasks) {
    parsed = { tasks: [] };
  }

  return parsed.tasks.map(task => ({
    ...task,
    dueDate: new Date(task.dueDate)
  }));
};

/**
 * Analyze check-in results and suggest priority topics
 */
export const analyzeCheckIn = async (checkInData, upcomingExams) => {
  const model = getModel();

  const topicRatingsText = checkInData.topicRatings.map(r =>
    `- ${r.topicName}: ${r.confidenceScore}/5`
  ).join('\n');

  const examsText = upcomingExams.map(e =>
    `- ${e.title} on ${format(new Date(e.examDate), 'MMM dd')}`
  ).join('\n');

  const prompt = `
You are an academic advisor analyzing a student's weekly self-assessment.

STUDENT CONFIDENCE RATINGS (1=Not started, 5=Very confident):
${topicRatingsText}

UPCOMING EXAMS:
${examsText}

OVERALL MOOD: ${checkInData.overallMood}

Analyze this data and respond ONLY with valid JSON:
{
  "insight": "2-3 sentence personalized insight about their preparation status",
  "priorityTopics": ["topic1", "topic2", "topic3"],
  "suggestion": "One specific, actionable study tip for this week",
  "readinessScore": number between 0-100
}
`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    return parseGeminiJSON(text) || {
      insight: "You're making steady progress. Focus on topics with lower confidence scores first.",
      priorityTopics: checkInData.topicRatings.slice(0, 2).map(r => r.topicName),
      suggestion: "Try the Pomodoro technique for better focus.",
      readinessScore: 65
    };
  } catch (error) {
    console.warn('Gemini analyzeCheckIn failed, using fallback.');
    return {
      insight: "Analysis paused. Based on your inputs, keep focusing on high-priority topics.",
      priorityTopics: ["Review all subjects"],
      suggestion: "Take short breaks every hour.",
      readinessScore: 50
    };
  }
};

/**
 * Suggest topics when student creates an exam
 */
export const suggestTopics = async (subject, examType) => {
  const model = getModel();

  const prompt = `
A student is preparing for a ${examType} exam in "${subject}".

Suggest a comprehensive list of topics they should cover.
Respond ONLY with valid JSON:
{
  "topics": [
    {
      "name": "Topic Name",
      "estimatedHours": number,
      "priority": "high|medium|low"
    }
  ]
}

Include 8-15 topics. Prioritize based on typical exam weightage.
Only output the JSON, nothing else.
`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    return parseGeminiJSON(text) || {
      topics: [
        { name: "Introduction to " + subject, estimatedHours: 2, priority: "high" },
        { name: "Core Concepts of " + subject, estimatedHours: 4, priority: "high" },
        { name: "Advanced Applications", estimatedHours: 6, priority: "medium" }
      ]
    };
  } catch (error) {
    console.warn('Gemini suggestTopics failed, using fallback.');
    return {
      topics: [
        { name: "Basics of " + subject, estimatedHours: 2, priority: "high" },
        { name: "Main syllabus content", estimatedHours: 5, priority: "medium" }
      ]
    };
  }
};

/**
 * Generate a study tip for a specific topic
 */
export const getStudyTip = async (topicName, subject) => {
  const model = getModel();

  const prompt = `
Give a practical, specific study tip for a student learning "${topicName}" in ${subject}.
Keep it to 2-3 sentences. Be direct and actionable. No fluff.
`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    return "Focus on practice problems and active recall for better retention.";
  }
};

/**
 * Generate placement prep roadmap
 */
export const generatePlacementRoadmap = async (targetRole, timeline) => {
  const model = getModel();

  const prompt = `
Create a preparation roadmap for a student aiming for the role of "${targetRole}" with a timeline of "${timeline}".

Focus on three areas: Technical/DSA, Aptitude/Core Subjects, and Interview/Soft Skills.

Respond ONLY with valid JSON:
{
  "dsa": ["list of 5-8 specific topics or tasks"],
  "aptitude": ["list of 5-8 specific topics or tasks"],
  "softSkills": ["list of 5-8 specific preparation tasks"]
}

Be specific to the role. Only output the JSON, nothing else. No markdown formatting.
`;

  try {
    const result = await model.generateContent(prompt + '\n\nAdd a "keyMilestones" array of 3-4 major goals.');
    const text = result.response.text().trim();
    return parseGeminiJSON(text) || {
      dsa: ["Arrays & Strings", "Linked Lists", "Recursion", "Searching & Sorting"],
      aptitude: ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability"],
      softSkills: ["Self-Introduction", "Resume Review", "Mock Interviews"],
      keyMilestones: ["Master core Data Structures", "Complete 200+ Practice Problems", "Crack technical interview rounds"]
    };
  } catch (error) {
    console.warn('Gemini generatePlacementRoadmap failed, using detailed fallback.');
    return {
      dsa: [
        "Complexity Analysis (Time & Space)",
        "Arrays, Strings & Two Pointers",
        "Recursion & Backtracking Fundamentals",
        "Stack, Queues & Linked Lists",
        "Trees, BST & Heap Concepts",
        "Graph Traversals (BFS/DFS)",
        "Dynamic Programming Basics"
      ],
      aptitude: [
        "Quantitative: Percentages, Profit & Loss",
        "Logical: Syllogisms, Blood Relations",
        "Data Interpretation: Charts & Graphs",
        "Core: Operating Systems & DBMS Basics",
        "Core: Computer Networks & SDLC"
      ],
      softSkills: [
        "Self-Introduction & Pitching",
        "Resume Tailoring & Review",
        "STAR Method for Behavioral Qs",
        "Mock HR Interview Practice",
        "Technical Communication Skills"
      ],
      keyMilestones: [
        "Complete 50 coding problems on LeetCode/GFG",
        "Build and host at least 1 major project",
        "Refine resume with Quantifiable achievements",
        "Cracking 2-3 full-length Mock Tests"
      ]
    };
  }
};

/**
 * Generate a mock interview question based on role and topic
 */
export const generateInterviewQuestion = async (role, category) => {
  const model = getModel();
  const prompt = `
You are a senior technical interviewer for a "${role}" position.
Generate ONE challenging interview question for the category: "${category}".

The question should be:
1. Specific to the role.
2. Focused on practical understanding or problem-solving.
3. Concise.

Respond ONLY with valid JSON:
{
  "question": "The interview question",
  "context": "Brief context or hint about what you're looking for",
  "expectedFocus": ["list of 3 key points the candidate should cover"]
}
`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    return parseGeminiJSON(text) || {
      question: `What is the most challenging problem you solved in ${category}?`,
      context: "I want to hear about your problem-solving process.",
      expectedFocus: ["Problem statement", "Solution approach", "Outcome"]
    };
  } catch (error) {
    return {
      question: `Can you explain the core fundamentals of ${category} in the context of a ${role}?`,
      context: "Explain basics clearly.",
      expectedFocus: ["Definition", "Key features", "Use cases"]
    };
  }
};

/**
 * Evaluate a mock interview response
 */
export const evaluateInterviewResponse = async (question, response, focus) => {
  const model = getModel();
  const prompt = `
You are a senior interviewer. Evaluate this candidate's response to your question.

QUESTION: "${question}"
CANDIDATE RESPONSE: "${response}"
EXPECTED FOCUS POINTS: ${focus.join(', ')}

Provide feedback and a score.
Respond ONLY with valid JSON:
{
  "feedback": "2-3 sentences of constructive feedback",
  "score": number between 0-10,
  "missedPoints": ["list of items they forgot to mention"],
  "modelAnswer": "A brief example of a perfect response"
}
`;

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    return parseGeminiJSON(text) || {
      feedback: "Good attempt. You covered the basics but could be more specific.",
      score: 7,
      missedPoints: ["Concrete examples", "Optimization details"],
      modelAnswer: "A great answer would start with the theory and follow with a specific example."
    };
  } catch (error) {
    return {
      feedback: "I received your response. Keep practicing your clarity and depth.",
      score: 0,
      missedPoints: [],
      modelAnswer: "Try to follow the STAR method (Situation, Task, Action, Result)."
    };
  }
};
