import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, Circle, ArrowRight, Flame } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DailyTasks = ({ dayNumber = 1 }) => {
  const [tasks, setTasks] = useState([]);
  const [phase, setPhase] = useState('');
  const [motivation, setMotivation] = useState('');
  const [completedTasks, setCompletedTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTasks();
  }, [dayNumber]);

  const loadTasks = async () => {
    try {
      const response = await axios.post(`${API}/tasks/daily`, {
        day_number: dayNumber,
        completed_tasks: completedTasks
      });
      
      setTasks(response.data.tasks);
      setPhase(response.data.phase);
      setMotivation(response.data.motivation);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (taskId) => {
    if (completedTasks.includes(taskId)) {
      setCompletedTasks(completedTasks.filter(id => id !== taskId));
    } else {
      setCompletedTasks([...completedTasks, taskId]);
    }
  };

  const completionPercentage = tasks.length > 0 
    ? Math.round((completedTasks.length / tasks.length) * 100)
    : 0;

  if (loading) {
    return (
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <p className="text-gray-600">Loading today's tasks...</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg" data-testid="daily-tasks">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-bold text-gray-900">Today's Focus</h3>
          <div className="flex items-center space-x-2">
            <Flame className="w-5 h-5 text-orange-500" />
            <span className="text-sm font-semibold text-gray-700">Day {dayNumber}</span>
          </div>
        </div>
        <p className="text-sm text-purple-600 font-medium">{phase}</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="text-gray-600">Progress</span>
          <span className="font-bold text-purple-600">{completionPercentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Tasks */}
      <div className="space-y-3 mb-4">
        {tasks.map((task, idx) => {
          const isCompleted = completedTasks.includes(task.id);
          const priorityColors = {
            high: 'border-red-200 bg-red-50',
            medium: 'border-yellow-200 bg-yellow-50',
            low: 'border-gray-200 bg-gray-50'
          };

          return (
            <div
              key={task.id}
              className={`border-2 rounded-lg p-3 ${priorityColors[task.priority]} ${
                isCompleted ? 'opacity-50' : ''
              }`}
            >
              <div className="flex items-start space-x-3">
                <button
                  onClick={() => toggleTask(task.id)}
                  className="flex-shrink-0 mt-0.5"
                >
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <Circle className="w-5 h-5 text-gray-400" />
                  )}
                </button>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className={`font-semibold ${isCompleted ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                      {task.title}
                    </h4>
                    <span className="text-xs text-gray-600">{task.estimated_time}</span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                  {task.tool && (
                    <Link
                      to={task.tool}
                      className="inline-flex items-center space-x-1 text-xs text-purple-600 hover:text-purple-700 font-medium"
                    >
                      <span>Use Tool</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Motivation */}
      <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg p-4 border-l-4 border-purple-600">
        <p className="text-sm text-gray-800">{motivation}</p>
      </div>

      {/* Completion Celebration */}
      {completionPercentage === 100 && (
        <div className="mt-4 bg-green-50 border-2 border-green-500 rounded-lg p-4 text-center">
          <p className="text-lg font-bold text-green-800 mb-1">🎉 All Done for Today!</p>
          <p className="text-sm text-green-700">Great work! Consistency is key to success!</p>
        </div>
      )}
    </div>
  );
};

export default DailyTasks;
