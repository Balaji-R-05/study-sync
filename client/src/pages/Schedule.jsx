import { useState, useEffect } from 'react';
import API from '../api/axios';
import TaskCard from '../components/ui/TaskCard';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { Sparkles, Calendar as CalendarIcon, Filter, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, addDays, startOfWeek } from 'date-fns';

const Schedule = () => {
  const [tasks, setTasks] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [generateLoading, setGenerateLoading] = useState(false);
  const [selectedExam, setSelectedExam] = useState('');
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    fetchTasks();
    fetchExams();
  }, [currentDate]);

  const fetchTasks = async () => {
    try {
      const date = format(currentDate, 'yyyy-MM-dd');
      const { data } = await API.get(`/schedule?date=${date}`);
      setTasks(data.data);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchExams = async () => {
    try {
      const { data } = await API.get('/exams');
      setExams(data.data);
    } catch (err) {
      console.error('Failed to fetch exams:', err);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!selectedExam) return alert('Please select an exam');
    setGenerateLoading(true);
    try {
      await API.post('/schedule/generate', { examId: selectedExam });
      fetchTasks();
      setIsModalOpen(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate schedule. Check AI config.');
    } finally {
      setGenerateLoading(false);
    }
  };

  const completeTask = async (id) => {
    try {
      await API.patch(`/schedule/${id}/complete`);
      fetchTasks();
    } catch (err) {
      alert('Failed to complete task');
    }
  };

  const skipTask = async (id) => {
    try {
      await API.patch(`/schedule/${id}/skip`);
      fetchTasks();
    } catch (err) {
      alert('Failed to skip task');
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await API.delete(`/schedule/${id}`);
      setTasks(tasks.filter(t => t._id !== id));
    } catch (err) {
      alert('Failed to delete task');
    }
  };

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(currentDate), i));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Study Schedule</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage your daily study targets</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="bg-gradient-to-r from-primary-600 to-indigo-600 hover:from-primary-700 hover:to-indigo-700 border-none shadow-lg shadow-primary-500/20">
          <Sparkles className="mr-2 h-4 w-4" /> AI Generate Schedule
        </Button>
      </div>

      {/* Date Navigation */}
      <div className="flex items-center justify-between rounded-xl border bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center space-x-2">
          <button onClick={() => setCurrentDate(addDays(currentDate, -1))} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            {format(currentDate, 'MMMM do, yyyy')}
          </span>
          <button onClick={() => setCurrentDate(addDays(currentDate, 1))} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-700">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
        <div className="hidden space-x-2 md:flex">
          {weekDays.map((day) => (
            <button
              key={day.toISOString()}
              onClick={() => setCurrentDate(day)}
              className={`flex flex-col items-center rounded-lg px-3 py-2 transition-all ${
                format(day, 'yyyy-MM-dd') === format(currentDate, 'yyyy-MM-dd')
                  ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30 scale-105'
                  : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <span className="text-[10px] uppercase tracking-wider font-bold">{format(day, 'EEE')}</span>
              <span className="text-sm font-black">{format(day, 'd')}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12">Loading tasks...</div>
        ) : tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskCard 
              key={task._id} 
              task={task} 
              onComplete={completeTask} 
              onSkip={skipTask} 
              onDelete={deleteTask} 
            />
          ))
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-gray-200 py-16 text-center dark:border-gray-700">
            <CalendarIcon className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-gray-500">No tasks planned for today.</p>
            <Button variant="ghost" className="mt-2" onClick={() => setIsModalOpen(true)}>
              Generate tasks with AI
            </Button>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="AI Schedule Generator">
        <form onSubmit={handleGenerate} className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Gemini AI will analyze your remaining syllabus topics and generate a prioritized daily task list.
          </p>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Select Exam</label>
            <select
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-primary-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
            >
              <option value="">Choose an exam...</option>
              {exams.map(e => (
                <option key={e._id} value={e._id}>{e.title} ({e.completionPercentage}% complete)</option>
              ))}
            </select>
          </div>
          <div className="rounded-lg bg-indigo-50 p-4 text-xs text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300">
            <strong>Note:</strong> Generating a new schedule will preserve existing completed tasks but may reorder pending ones for better efficiency.
          </div>
          <div className="flex justify-end space-x-3 pt-4">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={generateLoading}>
              <Sparkles className="mr-2 h-4 w-4" /> Generate Now
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Schedule;
