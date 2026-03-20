import { useState } from 'react';
import API from '../api/axios';
import Button from '../components/ui/Button';
import { Rocket, Target, Briefcase, ChevronRight, FileCode, Users, CheckCircle2, MessageSquare } from 'lucide-react';
import InterviewSimulator from '../components/placement/InterviewSimulator';

const Placement = () => {
  const [role, setRole] = useState('Software Engineer');
  const [timeline, setTimeline] = useState('3 months');
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState(null);
  const [activeTab, setActiveTab] = useState('roadmap'); // 'roadmap' or 'interview'

  const generateRoadmap = async () => {
    setLoading(true);
    try {
      const { data } = await API.post('/gemini/placement-roadmap', {
        targetRole: role,
        timeline
      });
      setRoadmap(data.data);
    } catch (err) {
      alert('Failed to generate roadmap');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-center justify-center text-center">
        <div className="mb-4 rounded-full bg-indigo-100 p-4 dark:bg-indigo-900/30">
          <Briefcase className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
        </div>
        <h2 className="text-3xl font-black text-gray-900 dark:text-white">Placement Command Center</h2>
        <p className="mt-2 text-gray-500">Generate custom DSA, Aptitude, and Interview roadmaps with Gemini AI.</p>
      </div>

 
      <div className="flex justify-center space-x-4 mb-4">
        <button
          onClick={() => setActiveTab('roadmap')}
          className={`flex items-center px-6 py-2 rounded-full font-bold transition-all ${
            activeTab === 'roadmap' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-50 dark:bg-gray-800'
          }`}
        >
          <Rocket className="mr-2 h-4 w-4" /> Roadmap
        </button>
        <button
          onClick={() => setActiveTab('interview')}
          className={`flex items-center px-6 py-2 rounded-full font-bold transition-all ${
            activeTab === 'interview' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white text-gray-600 hover:bg-gray-50 dark:bg-gray-800'
          }`}
        >
          <MessageSquare className="mr-2 h-4 w-4" /> Mock Interview
        </button>
      </div>

      {activeTab === 'interview' ? (
        <div className="mx-auto max-w-4xl">
          <InterviewSimulator role={role} />
        </div>
      ) : (
        <>
          {!roadmap ? (
        <div className="mx-auto max-w-2xl rounded-2xl border bg-white p-8 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="space-y-6">
            <div>
              <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300">Target Role</label>
              <input
                type="text"
                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Fullstack Developer, Data Scientist"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-bold text-gray-700 dark:text-gray-300">Preparation Timeline</label>
              <select
                className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 focus:border-indigo-500 focus:outline-none dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
              >
                <option value="1 month">Aggressive (1 Month)</option>
                <option value="3 months">Steady (3 Months)</option>
                <option value="6 months">Comprehensive (6 Months)</option>
              </select>
            </div>
            <Button size="lg" className="w-full bg-indigo-600 hover:bg-indigo-700" onClick={generateRoadmap} loading={loading}>
              <Rocket className="mr-2 h-5 w-5" /> Generate Career Roadmap
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-4 flex items-center text-indigo-600">
              <FileCode className="mr-2 h-6 w-6" />
              <h3 className="text-xl font-bold">Technical / DSA</h3>
            </div>
            <ul className="space-y-4">
              {roadmap.dsa?.map((item, i) => (
                <li key={i} className="flex text-sm text-gray-600 dark:text-gray-400">
                  <ChevronRight className="mr-2 h-4 w-4 flex-shrink-0 text-indigo-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-4 flex items-center text-green-600">
              <Target className="mr-2 h-6 w-6" />
              <h3 className="text-xl font-bold">Aptitude / Core</h3>
            </div>
            <ul className="space-y-4">
              {roadmap.aptitude?.map((item, i) => (
                <li key={i} className="flex text-sm text-gray-600 dark:text-gray-400">
                  <ChevronRight className="mr-2 h-4 w-4 flex-shrink-0 text-green-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
            <div className="mb-4 flex items-center text-orange-600">
              <Users className="mr-2 h-6 w-6" />
              <h3 className="text-xl font-bold">Interview / HR</h3>
            </div>
            <ul className="space-y-4">
              {roadmap.softSkills?.map((item, i) => (
                <li key={i} className="flex text-sm text-gray-600 dark:text-gray-400">
                  <ChevronRight className="mr-2 h-4 w-4 flex-shrink-0 text-orange-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          
          <div className="lg:col-span-3 rounded-2xl border bg-indigo-50 p-6 dark:border-indigo-900/30 dark:bg-indigo-900/20">
            <h3 className="text-xl font-bold text-indigo-900 dark:text-indigo-100 mb-4">Preparation Strategy & Next Steps</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-bold text-indigo-700 dark:text-indigo-300 mb-2">Key Milestones:</h4>
                <ul className="space-y-2">
                  {roadmap.keyMilestones?.map((m, i) => (
                    <li key={i} className="flex items-center text-sm text-gray-700 dark:text-gray-300">
                      <CheckCircle2 className="mr-2 h-4 w-4 text-indigo-500" /> {m}
                    </li>
                  ))}
                  {!roadmap.keyMilestones && (
                    <>
                      <li className="flex items-center text-sm text-gray-700 dark:text-gray-300"><CheckCircle2 className="mr-2 h-4 w-4 text-indigo-500" /> Complete core DSA patterns</li>
                      <li className="flex items-center text-sm text-gray-700 dark:text-gray-300"><CheckCircle2 className="mr-2 h-4 w-4 text-indigo-500" /> Solve 50+ medium LeetCode problems</li>
                      <li className="flex items-center text-sm text-gray-700 dark:text-gray-300"><CheckCircle2 className="mr-2 h-4 w-4 text-indigo-500" /> Finalize portfolio projects</li>
                    </>
                  )}
                </ul>
              </div>
              <div className="rounded-xl bg-white/50 p-6 dark:bg-gray-800/50">
                <h4 className="font-bold text-indigo-700 dark:text-indigo-300 mb-2">Preparation Strategy:</h4>
                <p className="text-sm text-indigo-800 dark:text-indigo-200 indent-4 leading-relaxed mb-4">
                  Focus on **consistency**. Solve at least 2 coding problems daily. For the first half of your timeline, focus on the <strong>Breadth</strong> of topics, ensuring you understand Every common data structure.
                </p>
                <p className="text-sm text-indigo-800 dark:text-indigo-200 indent-4 leading-relaxed">
                  In the second half, shift focus to <strong>Depth</strong> and speed. Time your practice sessions and start participating in weekly contests. Don't ignore core subjects like OS and DBMS, as they often decide the final selection.
                </p>
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-3 flex justify-center mt-4">
            <Button variant="secondary" onClick={() => setRoadmap(null)}>Back to Settings</Button>
          </div>
          </div>
        )}
      </>
    )}
    </div>
  );
};

export default Placement;
