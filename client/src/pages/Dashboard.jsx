import { useState, useEffect } from 'react';
import API from '../api/axios';
import { 
  Calendar, 
  CheckCircle2, 
  Clock, 
  Flame, 
  TrendingUp,
  AlertCircle,
  Lightbulb
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Dashboard = () => {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [tip, setTip] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const [summaryRes, tipRes] = await Promise.all([
          API.get('/progress/summary'),
          API.post('/gemini/study-tip', { topic: 'General Study Habits' })
        ]);
        setSummary(summaryRes.data.data);
        setTip(tipRes.data.tip);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  const stats = [
    { name: 'Study Streak', value: `${user?.streak || 0} Days`, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-50' },
    { name: 'Task Completion', value: `${summary?.overallCompletion || 0}%`, icon: CheckCircle2, color: 'text-green-500', bg: 'bg-green-50' },
    { name: 'Active Exams', value: summary?.activeExams?.length || 0, icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-50' },
    { name: 'Study Hours', value: `${summary?.totalStudyHours || 0}h`, icon: Clock, color: 'text-purple-500', bg: 'bg-purple-50' },
  ];

  if (loading) return <div className="text-center py-10">Loading your summary...</div>;

  return (
    <div className="space-y-6">
      {tip && (
        <div className="flex items-center rounded-xl bg-primary-50 p-4 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400">
          <Lightbulb className="mr-3 h-5 w-5 flex-shrink-0" />
          <p className="text-sm font-medium"><strong>Daily Tip:</strong> {tip}</p>
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <div key={item.name} className="flex items-center rounded-xl border bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800 transition-all hover:shadow-md">
            <div className={`mr-4 rounded-lg p-3 ${item.bg}`}>
              <item.icon className={`h-6 w-6 ${item.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{item.name}</p>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Today's Tasks */}
        <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Today's Tasks</h3>
            <span className="rounded-full bg-primary-100 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-900/50 dark:text-primary-400">
              {summary?.todayTasks?.length || 0} Total
            </span>
          </div>
          <div className="space-y-3">
            {summary?.todayTasks?.length > 0 ? (
              summary.todayTasks.map((task) => (
                <div key={task._id} className="flex items-center justify-between rounded-lg border border-gray-100 p-3 dark:border-gray-700">
                  <div className="flex items-center">
                    <CheckCircle2 className={`h-5 w-5 mr-3 ${task.status === 'completed' ? 'text-green-500' : 'text-gray-300'}`} />
                    <div>
                      <p className={`font-medium ${task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
                        {task.taskTitle}
                      </p>
                      <p className="text-xs text-gray-500">{task.examId?.title}</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-gray-400">{task.estimatedMinutes}m</span>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-gray-500 italic">
                No tasks for today. Relax!
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Exams */}
        <div className="rounded-xl border bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Upcoming Exams</h3>
          </div>
          <div className="space-y-4">
            {summary?.upcomingExams?.length > 0 ? (
              summary.upcomingExams.map((exam) => (
                <div key={exam._id} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="mr-4 rounded-lg bg-gray-100 p-2 dark:bg-gray-700">
                      <Calendar className="h-5 w-5 text-gray-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-800 dark:text-gray-200">{exam.title}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(exam.examDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-red-500">
                      {Math.ceil((new Date(exam.examDate) - new Date()) / (1000 * 60 * 60 * 24))} Days Left
                    </p>
                    <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                      <div 
                        className="h-full bg-primary-500" 
                        style={{ width: `${exam.completionPercentage}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-gray-500 italic">
                No active exams found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
