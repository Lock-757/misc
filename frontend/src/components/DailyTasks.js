import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, Circle, ArrowRight, Flame, Download, Trophy } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DailyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [phase, setPhase] = useState('');
  const [dayNumber, setDayNumber] = useState(1);
  const [streak, setStreak] = useState({ current_streak: 0, total_tasks_completed: 0 });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    loadTasks();
    loadStreak();
  }, []);

  const loadTasks = async () => {
    try {
      const response = await axios.get(`${API}/tasks/today`);
      setTasks(response.data.tasks || []);
      setPhase(response.data.phase || '');
      setDayNumber(response.data.day_number || 1);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStreak = async () => {
    try {
      const response = await axios.get(`${API}/tasks/streak`);
      setStreak(response.data);
    } catch (error) {
      console.error('Failed to load streak:', error);
    }
  };

  const toggleTask = async (taskId, currentStatus) => {
    setUpdating(taskId);
    try {
      const response = await axios.put(`${API}/tasks/update`, {
        task_id: taskId,
        completed: !currentStatus
      });
      setTasks(response.data.tasks || []);
      // Refresh streak
      loadStreak();
    } catch (error) {
      console.error('Failed to update task:', error);
    } finally {
      setUpdating(null);
    }
  };

  const downloadDailyPlan = async () => {
    try {
      const response = await axios.get(`${API}/export/daily-plan/${dayNumber}`, {
        responseType: 'blob'
      });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `day_${dayNumber}_plan.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to download plan:', error);
    }
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const completionPercentage = tasks.length > 0 
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  const getMotivation = () => {
    if (completionPercentage === 100) return "Amazing! You crushed it today!";
    if (completionPercentage >= 66) return "Almost there! One more push!";
    if (completionPercentage >= 33) return "Great progress! Keep going!";
    return "Let's get started! Every task counts.";
  };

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
          <div className="flex items-center gap-3">
            {streak.current_streak > 0 && (
              <div className="flex items-center gap-1 bg-orange-100 px-2 py-1 rounded-full">
                <Flame className="w-4 h-4 text-orange-500" />
                <span className="text-xs font-bold text-orange-700">{streak.current_streak} day streak</span>
              </div>
            )}
            <div className="flex items-center gap-1 bg-purple-100 px-2 py-1 rounded-full">
              <Trophy className="w-4 h-4 text-purple-600" />
              <span className="text-xs font-bold text-purple-700">Day {dayNumber}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm text-purple-600 font-medium">{phase}</p>
          <button
            onClick={downloadDailyPlan}
            className="flex items-center gap-1 text-xs text-gray-600 hover:text-purple-600 transition-colors"
          >
            <Download className="w-3 h-3" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="text-gray-600">Progress</span>
          <span className="font-bold text-purple-600">{completionPercentage}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full transition-all duration-500"
            style={{ width: `${completionPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Tasks */}
      <div className="space-y-3 mb-4">
        {tasks.map((task) => {
          const isCompleted = task.completed;
          const isUpdating = updating === task.id;
          const priorityColors = {
            high: 'border-red-200 bg-red-50',
            medium: 'border-yellow-200 bg-yellow-50',
            low: 'border-gray-200 bg-gray-50'
          };

          return (
            <div
              key={task.id}
              className={`border-2 rounded-lg p-3 transition-all duration-300 ${priorityColors[task.priority] || 'border-gray-200 bg-gray-50'} ${
                isCompleted ? 'opacity-60' : ''
              } ${isUpdating ? 'scale-98' : ''}`}
            >
              <div className="flex items-start space-x-3">
                <button
                  onClick={() => toggleTask(task.id, isCompleted)}
                  className="flex-shrink-0 mt-0.5 transition-transform hover:scale-110"
                  disabled={isUpdating}
                >
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  ) : (
                    <Circle className={`w-5 h-5 ${isUpdating ? 'text-purple-400 animate-pulse' : 'text-gray-400'}`} />
                  )}
                </button>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className={`font-semibold ${isCompleted ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                      {task.task}
                    </h4>
                    <span className="text-xs text-gray-600">{task.time}</span>
                  </div>
                  <p className="text-sm text-gray-600">{task.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Motivation */}
      <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg p-4 border-l-4 border-purple-600">
        <p className="text-sm text-gray-800">{getMotivation()}</p>
      </div>

      {/* Completion Celebration */}
      {completionPercentage === 100 && (
        <div className="mt-4 bg-green-50 border-2 border-green-500 rounded-lg p-4 text-center animate-pulse">
          <p className="text-lg font-bold text-green-800 mb-1">All Done for Today!</p>
          <p className="text-sm text-green-700">
            {streak.current_streak > 1 
              ? `${streak.current_streak} days in a row! You're on fire!`
              : "Great work! Come back tomorrow to build your streak!"}
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between text-xs text-gray-500">
        <span>Total tasks completed: {streak.total_tasks_completed}</span>
        <span>Best streak: {streak.longest_streak || streak.current_streak} days</span>
      </div>
    </div>
  );
};

export default DailyTasks;
