import { useState, useEffect } from 'react';
import API from '../api/axios';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { Plus, GraduationCap, Calendar, Trash2, Edit2, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Exams = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', examDate: '', subject: '' });
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      const { data } = await API.get('/exams');
      setExams(data.data);
    } catch (err) {
      console.error('Failed to fetch exams:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);
    try {
      await API.post('/exams', formData);
      fetchExams();
      setIsModalOpen(false);
      setFormData({ title: '', examDate: '', subject: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create exam');
    } finally {
      setSubmitLoading(false);
    }
  };

  const deleteExam = async (id) => {
    if (!window.confirm('Are you sure you want to delete this exam? All related tasks will be removed.')) return;
    try {
      await API.delete(`/exams/${id}`);
      setExams(exams.filter(e => e._id !== id));
    } catch (err) {
      alert('Failed to delete exam');
    }
  };

  if (loading) return <div className="text-center py-10">Loading exams...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Your Exams</h3>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Add Exam
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {exams.map((exam) => (
          <div key={exam._id} className="group relative rounded-2xl border bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-4 flex items-start justify-between">
              <div className="rounded-xl bg-primary-50 p-3 dark:bg-primary-900/30">
                <GraduationCap className="h-6 w-6 text-primary-600 dark:text-primary-400" />
              </div>
              <div className="flex space-x-2">
                <button onClick={() => deleteExam(exam._id)} className="text-gray-400 hover:text-red-500 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            
            <Link to={`/exams/${exam._id}`} className="block">
              <h4 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-primary-600 transition-colors">
                {exam.title}
              </h4>
              <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">{exam.subject}</p>
              
              <div className="mb-4 flex items-center text-sm text-gray-500">
                <Calendar className="mr-2 h-4 w-4" />
                {new Date(exam.examDate).toLocaleDateString()}
              </div>

              <div className="relative pt-1">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <span className="inline-block rounded-full bg-primary-100 px-2 py-1 text-xs font-semibold text-primary-600 dark:bg-primary-900/50">
                      {exam.completionPercentage}% Complete
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">
                      {exam.topics?.length || 0} Topics
                    </span>
                  </div>
                </div>
                <div className="mb-4 flex h-2 overflow-hidden rounded bg-gray-100 text-xs dark:bg-gray-700">
                  <div
                    style={{ width: `${exam.completionPercentage}%` }}
                    className="flex flex-col justify-center whitespace-nowrap bg-primary-500 text-center text-white shadow-none transition-all duration-500"
                  ></div>
                </div>
              </div>

              <div className="flex items-center text-sm font-bold text-primary-600">
                View Details <ChevronRight className="ml-1 h-4 w-4" />
              </div>
            </Link>
          </div>
        ))}
        {exams.length === 0 && (
          <div className="col-span-full rounded-2xl border-2 border-dashed border-gray-200 py-12 text-center dark:border-gray-700">
            <GraduationCap className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-gray-500">No exams added yet. Start by adding your first exam!</p>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add New Exam">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Exam Title</label>
            <input
              type="text"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="e.g. Midterm Physics"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Subject</label>
            <input
              type="text"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              placeholder="e.g. Science"
              value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
            <input
              type="date"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              value={formData.examDate}
              onChange={(e) => setFormData({ ...formData, examDate: e.target.value })}
            />
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submitLoading}>Create Exam</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Exams;
