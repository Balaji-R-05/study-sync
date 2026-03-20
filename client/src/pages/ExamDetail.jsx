import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { 
  ArrowLeft, 
  Plus, 
  CheckCircle2, 
  Circle, 
  Trash2, 
  Sparkles,
  BookOpen
} from 'lucide-react';

const ExamDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [topicName, setTopicName] = useState('');
  const [topicHours, setTopicHours] = useState(2);
  const [suggestLoading, setSuggestLoading] = useState(false);

  useEffect(() => {
    fetchExam();
  }, [id]);

  const fetchExam = async () => {
    try {
      const { data } = await API.get(`/exams/${id}`);
      setExam(data.data);
    } catch (err) {
      console.error('Failed to fetch exam:', err);
    } finally {
      setLoading(false);
    }
  };

  const addTopic = async (e) => {
    e.preventDefault();
    try {
      const updatedTopics = [...(exam.topics || []), { name: topicName, estimatedHours: topicHours }];
      const { data } = await API.put(`/exams/${id}`, { topics: updatedTopics });
      setExam(data.data);
      setIsModalOpen(false);
      setTopicName('');
    } catch (err) {
      alert('Failed to add topic');
    }
  };

  const toggleTopic = async (topicId, currentStatus) => {
    try {
      const { data } = await API.patch(`/exams/${id}/topics/${topicId}`, {
        status: currentStatus === 'completed' ? 'pending' : 'completed'
      });
      setExam(data.data);
    } catch (err) {
      alert('Failed to update topic status');
    }
  };

  const suggestTopics = async () => {
    setSuggestLoading(true);
    try {
      const { data } = await API.post('/gemini/suggest-topics', {
        examTitle: exam.title,
        subject: exam.subject
      });
      // Append suggested topics
      const newTopics = data.topics.map(t => ({ name: t, estimatedHours: 2, status: 'pending' }));
      const updatedTopics = [...(exam.topics || []), ...newTopics];
      const res = await API.put(`/exams/${id}`, { topics: updatedTopics });
      setExam(res.data.data);
    } catch (err) {
      alert('AI Suggestion failed. Please check Gemini API Key/Internet.');
    } finally {
      setSuggestLoading(false);
    }
  };

  if (loading) return <div className="text-center py-10">Loading exam details...</div>;
  if (!exam) return <div className="text-center py-10">Exam not found.</div>;

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/exams')} className="flex items-center text-sm font-medium text-gray-500 hover:text-primary-600 dark:text-gray-400">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Exams
      </button>

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white">{exam.title}</h2>
          <p className="text-lg text-gray-500 dark:text-gray-400">{exam.subject} • {new Date(exam.examDate).toLocaleDateString()}</p>
        </div>
        <div className="flex space-x-3">
          <Button variant="secondary" onClick={suggestTopics} loading={suggestLoading}>
            <Sparkles className="mr-2 h-4 w-4" /> Suggest Topics (AI)
          </Button>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" /> Add Topic
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-xl font-bold text-gray-900 dark:text-white">Syllabus Topics</h3>
            <div className="divide-y dark:divide-gray-700">
              {exam.topics?.length > 0 ? (
                exam.topics.map((topic) => (
                  <div key={topic._id} className="flex items-center justify-between py-4">
                    <div className="flex items-center">
                      <button onClick={() => toggleTopic(topic._id, topic.status)}>
                        {topic.status === 'completed' ? (
                          <CheckCircle2 className="mr-3 h-6 w-6 text-green-500" />
                        ) : (
                          <Circle className="mr-3 h-6 w-6 text-gray-300" />
                        )}
                      </button>
                      <span className={`font-medium ${topic.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
                        {topic.name}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-gray-400">
                      ~{topic.estimatedHours} hrs
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center text-gray-500">
                  No topics added yet. Add manually or use AI suggestions!
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Exam Progress</h3>
            <div className="relative pt-1">
              <div className="mb-4 flex h-4 overflow-hidden rounded-full bg-gray-100 text-xs dark:bg-gray-700">
                <div
                  style={{ width: `${exam.completionPercentage}%` }}
                  className="flex flex-col justify-center whitespace-nowrap bg-primary-500 text-center text-white shadow-none transition-all duration-500"
                ></div>
              </div>
              <p className="text-center text-2xl font-black text-gray-900 dark:text-white">{exam.completionPercentage}%</p>
              <p className="text-center text-sm text-gray-500">Overall Completion</p>
            </div>
            
            <div className="mt-8 space-y-4">
              <div className="flex items-center justify-between border-t pt-4 dark:border-gray-700">
                <span className="text-sm text-gray-500">Total Topics</span>
                <span className="font-bold text-gray-900 dark:text-white">{exam.topics?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-500">Est. Prep Time</span>
                <span className="font-bold text-gray-900 dark:text-white">{exam.totalEstimatedHours || 0} hrs</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Syllabus Topic">
        <form onSubmit={addTopic} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Topic Name</label>
            <input
              type="text"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="e.g. Thermodynamics, Linear Algebra"
              value={topicName}
              onChange={(e) => setTopicName(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Est. Study Hours</label>
            <input
              type="number"
              required
              min="1"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              value={topicHours}
              onChange={(e) => setTopicHours(parseInt(e.target.value))}
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit">Add Topic</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ExamDetail;
