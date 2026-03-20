import { CheckCircle2, Circle, Clock, Trash2, FastForward } from 'lucide-react';
import Button from '../ui/Button';

const TaskCard = ({ task, onComplete, onSkip, onDelete }) => {
  const isCompleted = task.status === 'completed';
  const isSkipped = task.status === 'skipped';

  return (
    <div className={`flex items-center justify-between rounded-xl border p-4 shadow-sm transition-all hover:shadow-md dark:border-gray-700 ${isCompleted ? 'bg-green-50/30' : 'bg-white dark:bg-gray-800'}`}>
      <div className="flex items-center space-x-4">
        <button 
          onClick={() => onComplete(task._id)} 
          disabled={isCompleted}
          className="transition-transform active:scale-95"
        >
          {isCompleted ? (
            <CheckCircle2 className="h-6 w-6 text-green-500" />
          ) : (
            <Circle className={`h-6 w-6 ${isSkipped ? 'text-gray-400' : 'text-gray-300'}`} />
          )}
        </button>
        
        <div>
          <h4 className={`font-bold transition-all ${isCompleted ? 'text-gray-400 line-through' : 'text-gray-900 dark:text-gray-100'}`}>
            {task.taskTitle}
          </h4>
          <div className="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-400">
            <span className="flex items-center"><Clock className="mr-1 h-3 w-3" /> {task.estimatedMinutes}m</span>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 dark:bg-gray-700 uppercase">{task.taskType}</span>
            <span className="font-medium text-primary-600 truncate max-w-[120px]">{task.examId?.title}</span>
          </div>
        </div>
      </div>

      <div className="flex space-x-2">
        {!isCompleted && !isSkipped && (
          <button 
            onClick={() => onSkip(task._id)}
            className="rounded-lg p-2 text-gray-400 hover:bg-yellow-50 hover:text-yellow-600 dark:hover:bg-yellow-900/20"
            title="Skip for now"
          >
            <FastForward className="h-4 w-4" />
          </button>
        )}
        <button 
          onClick={() => onDelete(task._id)}
          className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20"
          title="Delete task"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
