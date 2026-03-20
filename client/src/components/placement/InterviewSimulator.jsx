import { useState } from 'react';
import API from '../../api/axios';
import Button from '../ui/Button';
import { Sparkles, Send, RefreshCw, MessageSquare, Award, AlertCircle } from 'lucide-react';

const InterviewSimulator = ({ role }) => {
  const [category, setCategory] = useState('Technical');
  const [question, setQuestion] = useState(null);
  const [userResponse, setUserResponse] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const startInterview = async () => {
    setLoading(true);
    setFeedback(null);
    setUserResponse('');
    try {
      const { data } = await API.post('/gemini/interview-question', {
        role,
        category
      });
      setQuestion(data.data);
    } catch (err) {
      console.error(err);
      alert('Failed to get interview question');
    } finally {
      setLoading(false);
    }
  };

  const submitResponse = async () => {
    if (!userResponse.trim()) return alert('Please provide a response');
    
    setSubmitting(true);
    try {
      const { data } = await API.post('/gemini/evaluate-interview', {
        question: question.question,
        response: userResponse,
        focus: question.expectedFocus
      });
      setFeedback(data.data);
    } catch (err) {
      console.error(err);
      alert('Failed to evaluate response');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800 transition-all overflow-hidden">
      <div className="border-b bg-gray-50/50 p-6 dark:border-gray-700 dark:bg-gray-900/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="rounded-lg bg-indigo-100 p-2 dark:bg-indigo-900/40">
              <MessageSquare className="h-5 w-5 text-indigo-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">AI Interview Simulator</h3>
          </div>
          {!question && (
            <div className="flex space-x-2">
              {['Technical', 'DSA', 'Behavioral', 'System Design'].map(c => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`rounded-full px-4 py-1 text-xs font-bold transition-all ${
                    category === c ? 'bg-indigo-600 text-white shadow-md' : 'bg-gray-200 text-gray-600 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-400'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        {!question ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Sparkles className="mb-4 h-12 w-12 text-indigo-400" />
            <h4 className="text-lg font-bold text-gray-800 dark:text-gray-200">Practice for your {role} role</h4>
            <p className="mb-8 max-w-sm text-gray-500">
              Select a category and let Gemini AI challenge you with real-world interview questions.
            </p>
            <Button size="lg" onClick={startInterview} loading={loading}>
              Start Mock Interview
            </Button>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="rounded-xl bg-indigo-50 p-6 dark:bg-indigo-900/10">
              <span className="mb-2 block text-xs font-black uppercase tracking-wider text-indigo-600">{category} Question</span>
              <p className="text-lg font-bold text-gray-900 dark:text-white leading-relaxed">
                {question.question}
              </p>
              {question.context && (
                <p className="mt-2 text-sm italic text-gray-500">{question.context}</p>
              )}
            </div>

            {!feedback ? (
              <div className="space-y-4">
                <textarea
                  className="w-full rounded-xl border border-gray-300 bg-gray-50 p-4 min-h-[150px] focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  placeholder="Type your response here..."
                  value={userResponse}
                  onChange={(e) => setUserResponse(e.target.value)}
                  disabled={submitting}
                />
                <div className="flex justify-end space-x-3">
                  <Button variant="secondary" onClick={() => setQuestion(null)}>Cancel</Button>
                  <Button onClick={submitResponse} loading={submitting}>
                    <Send className="mr-2 h-4 w-4" /> Submit Answer
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900/30 dark:bg-green-900/10">
                  <div className="flex items-center">
                    <Award className="mr-3 h-8 w-8 text-green-600" />
                    <div>
                      <h5 className="font-bold text-green-900 dark:text-green-300">Feedback Received</h5>
                      <p className="text-sm text-green-800/80">Gemini Score: <span className="text-lg font-black">{feedback.score}/10</span></p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <h5 className="mb-2 font-bold text-gray-900 dark:text-gray-100 flex items-center">
                      <MessageSquare className="mr-2 h-4 w-4 text-indigo-500" /> Interviewer Notes
                    </h5>
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed italic">
                      "{feedback.feedback}"
                    </p>
                  </div>

                  <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                    <h5 className="mb-2 font-bold text-gray-900 dark:text-gray-100 flex items-center text-red-600">
                      <AlertCircle className="mr-2 h-4 w-4" /> Areas for Improvement
                    </h5>
                    <ul className="list-disc pl-5 space-y-1">
                      {feedback.missedPoints?.map((p, i) => (
                        <li key={i} className="text-sm text-gray-600 dark:text-gray-400">{p}</li>
                      ))}
                      {(!feedback.missedPoints || feedback.missedPoints.length === 0) && (
                        <li className="text-sm text-gray-500 italic">No major points missed!</li>
                      )}
                    </ul>
                  </div>

                  <div className="md:col-span-2 rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 dark:border-indigo-900/20 dark:bg-indigo-900/5">
                    <h5 className="mb-2 font-bold text-indigo-900 dark:text-indigo-300">Target Model Answer:</h5>
                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                      {feedback.modelAnswer}
                    </p>
                  </div>
                </div>

                <div className="flex justify-center space-x-3 pt-4">
                  <Button variant="secondary" onClick={() => { setQuestion(null); setFeedback(null); }}>
                    Choose New Category
                  </Button>
                  <Button onClick={startInterview} loading={loading}>
                    <RefreshCw className="mr-2 h-4 w-4" /> Next Question
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default InterviewSimulator;
