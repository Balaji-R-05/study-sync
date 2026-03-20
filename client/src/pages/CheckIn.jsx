import { useState, useEffect } from 'react';
import API from '../api/axios';
import Button from '../components/ui/Button';
import { Sparkles, CheckCircle2, AlertCircle, Quote } from 'lucide-react';

const CheckIn = () => {
  const [exams, setExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [ratings, setRatings] = useState({});
  const [mood, setMood] = useState('Neutral');
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [insight, setInsight] = useState(null);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const { data } = await API.get('/exams');
      setExams(data.data);
      if (data.data.length > 0) setSelectedExam(data.data[0]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRatingChange = (topicId, value) => {
    setRatings({ ...ratings, [topicId]: parseInt(value) });
  };

  const handleSubmit = async () => {
    const topicRatings = Object.entries(ratings).map(([topicId, rating]) => {
      const topic = selectedExam.topics.find(t => t._id === topicId);
      return {
        topicName: topic?.name || 'Unknown Topic',
        examId: selectedExam._id,
        confidenceScore: rating
      };
    });

    if (topicRatings.length === 0) return alert('Please rate at least one topic');

    setSubmitLoading(true);
    try {
      const { data } = await API.post('/checkins', {
        topicRatings,
        overallMood: mood
      });
      setInsight(data.data.aiInsight || data.data.insight);
      alert('Check-in submitted successfully! AI analysis complete.');
    } catch (err) {
      alert('Failed to submit check-in');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) return <div className="text-center py-10">Loading check-in data...</div>;

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="text-center">
        <h2 className="text-3xl font-black text-gray-900 dark:text-white">Weekly Readiness Check-In</h2>
        <p className="mt-2 text-gray-500">Rate your confidence in syllabus topics to get AI study priorities.</p>
      </div>

      {!insight ? (
        <div className="rounded-2xl border bg-white p-8 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-8">
            <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300">Select Exam to Assess</label>
            <select
              className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 focus:border-primary-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              value={selectedExam?._id}
              onChange={(e) => setSelectedExam(exams.find(ex => ex._id === e.target.value))}
            >
              {exams.map(e => (
                <option key={e._id} value={e._id}>{e.title}</option>
              ))}
            </select>
          </div>

          <div className="space-y-6">
            <h4 className="text-lg font-bold text-gray-800 dark:text-gray-200">Topic Confidence (1-5)</h4>
            {selectedExam?.topics?.map((topic) => (
              <div key={topic._id} className="flex flex-col gap-4 border-b pb-6 last:border-0 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-medium text-gray-700 dark:text-gray-300">{topic.name}</span>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      onClick={() => handleRatingChange(topic._id, val)}
                      className={`h-10 w-10 rounded-lg font-bold transition-all ${
                        ratings[topic._id] === val 
                        ? 'bg-primary-600 text-white shadow-lg' 
                        : 'bg-gray-100 text-gray-400 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t pt-8 dark:border-gray-700">
            <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300">How's your prep mood?</label>
            <div className="flex flex-wrap gap-2">
              {['Stressed', 'Worried', 'Neutral', 'Confident', 'Excited'].map(m => (
                <button
                  key={m}
                  onClick={() => setMood(m)}
                  className={`rounded-full px-6 py-2 text-sm font-bold transition-all ${
                    mood === m ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/50 dark:text-primary-400' : 'bg-gray-50 text-gray-500 hover:bg-gray-100 dark:bg-gray-700'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 flex justify-center">
            <Button size="lg" className="w-full sm:w-64" onClick={handleSubmit} loading={submitLoading}>
              <Sparkles className="mr-2 h-5 w-5" /> Analyze Readiness
            </Button>
          </div>
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-6">
          <div className="rounded-2xl border-l-8 border-l-primary-600 bg-white p-8 shadow-xl dark:border-gray-700 dark:bg-gray-800">
            <div className="flex items-start">
              <Quote className="mr-4 h-8 w-8 text-primary-200" />
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Gemini AI Analysis</h3>
                <p className="text-lg italic leading-relaxed text-gray-700 dark:text-gray-300">
                  {insight}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex justify-center">
            <Button variant="secondary" onClick={() => setInsight(null)}>Start New Assessment</Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckIn;
