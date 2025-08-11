import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Target, Plus, TrendingUp, Calendar, Award, Lightbulb, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { createGoal, getGoals, updateGoalProgress } from '../api/goals';

const SmartGoalSettingPage = () => {
  const { user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    type: 'target',
    target: {
      value: '',
      unit: '',
      deadline: ''
    },
    habit: {
      frequency: 'daily',
      target: ''
    },
    priority: 'medium',
    isPublic: false
  });

  const goalCategories = [
    { value: 'weight-loss', label: 'Weight Loss', icon: TrendingUp, color: 'bg-red-100 text-red-600' },
    { value: 'muscle-gain', label: 'Muscle Gain', icon: Target, color: 'bg-blue-100 text-blue-600' },
    { value: 'endurance', label: 'Endurance', icon: TrendingUp, color: 'bg-green-100 text-green-600' },
    { value: 'strength', label: 'Strength', icon: Award, color: 'bg-purple-100 text-purple-600' },
    { value: 'flexibility', label: 'Flexibility', icon: Target, color: 'bg-yellow-100 text-yellow-600' },
    { value: 'general', label: 'General Fitness', icon: Target, color: 'bg-gray-100 text-gray-600' }
  ];

  const aiSuggestions = [
    {
      title: 'Lose 5kg in 3 months',
      description: 'Based on your current weight and activity level',
      category: 'weight-loss',
      type: 'target',
      target: { value: '5', unit: 'kg', deadline: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] }
    },
    {
      title: 'Run 5km without stopping',
      description: 'Improve your cardiovascular endurance',
      category: 'endurance',
      type: 'target',
      target: { value: '5', unit: 'km', deadline: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] }
    },
    {
      title: 'Workout 4 times per week',
      description: 'Build a consistent exercise routine',
      category: 'general',
      type: 'habit',
      habit: { frequency: 'weekly', target: '4' }
    }
  ];

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await getGoals();
      setGoals(Array.isArray(response) ? response : response.goals || []);
    } catch (error) {
      setGoals([]);
      toast.error('Failed to fetch goals');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createGoal(formData);
      setFormData({
        title: '',
        description: '',
        category: '',
        type: 'target',
        target: { value: '', unit: '', deadline: '' },
        habit: { frequency: 'daily', target: '' },
        priority: 'medium',
        isPublic: false
      });
      setShowForm(false);
      fetchGoals();
      toast.success('Goal created successfully!');
    } catch (error) {
      toast.error('Failed to create goal');
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestion = (suggestion) => {
    setFormData(suggestion);
    setShowForm(true);
  };

  const updateProgress = async (goalId, progress) => {
    try {
      await updateGoalProgress(goalId, { progress });
      fetchGoals();
      toast.success('Progress updated!');
    } catch (error) {
      toast.error('Failed to update progress');
    }
  };

  const getCategoryIcon = (category) => {
    const cat = goalCategories.find(c => c.value === category);
    return cat ? cat.icon : Target;
  };

  const getCategoryColor = (category) => {
    const cat = goalCategories.find(c => c.value === category);
    return cat ? cat.color : 'bg-gray-100 text-gray-600';
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Smart Goal Setting</h1>
          <p className="text-gray-600">Set personalized fitness goals with AI-powered suggestions</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* AI Suggestions */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center mb-4">
                <Lightbulb className="w-5 h-5 text-yellow-500 mr-2" />
                <h2 className="text-lg font-semibold text-gray-900">AI Suggestions</h2>
              </div>
              <div className="space-y-3">
                {aiSuggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-300 hover:bg-blue-50 transition-colors"
                    onClick={() => handleSuggestion(suggestion)}
                  >
                    <h3 className="font-medium text-gray-900">{suggestion.title}</h3>
                    <p className="text-sm text-gray-600">{suggestion.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Goals List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Your Goals</h2>
                <button
                  onClick={() => setShowForm(true)}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Goal</span>
                </button>
              </div>

              <div className="space-y-4">
                {(goals || []).map((goal) => (
                  <div key={goal._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <div className={`p-1 rounded ${getCategoryColor(goal.category)}`}>
                            {React.createElement(getCategoryIcon(goal.category), { className: 'w-4 h-4' })}
                          </div>
                          <h3 className="font-medium text-gray-900">{goal.title}</h3>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            goal.status === 'active' ? 'bg-green-100 text-green-800' :
                            goal.status === 'completed' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {goal.status}
                          </span>
                        </div>
                        <p className="text-gray-600 text-sm mb-3">{goal.description}</p>
                        
                        {/* Progress Bar */}
                        <div className="mb-3">
                          <div className="flex justify-between text-sm text-gray-600 mb-1">
                            <span>Progress</span>
                            <span>{goal.progress.percentage || 0}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${goal.progress.percentage || 0}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Goal Details */}
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          {goal.type === 'target' && goal.target && (
                            <>
                              <span>Target: {goal.target.value} {goal.target.unit}</span>
                              <span>Deadline: {new Date(goal.target.deadline).toLocaleDateString()}</span>
                            </>
                          )}
                          {goal.type === 'habit' && goal.habit && (
                            <span>{goal.habit.frequency}: {goal.habit.target}</span>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col space-y-2 ml-4">
                        {goal.status === 'active' && (
                          <button
                            onClick={() => updateProgress(goal._id, Math.min((goal.progress.percentage || 0) + 10, 100))}
                            className="btn btn-sm btn-secondary"
                          >
                            Update Progress
                          </button>
                        )}
                        <button className="btn btn-sm btn-outline">
                          Edit
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {goals.length === 0 && (
                  <div className="text-center py-8">
                    <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No goals yet</h3>
                    <p className="text-gray-600 mb-4">Create your first fitness goal to get started</p>
                    <button
                      onClick={() => setShowForm(true)}
                      className="btn btn-primary"
                    >
                      Create Goal
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Goal Creation Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h2 className="text-xl font-semibold mb-4">Create New Goal</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="input w-full"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="input w-full"
                    rows="3"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="input w-full"
                    required
                  >
                    <option value="">Select category</option>
                    {goalCategories.map((cat) => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="input w-full"
                  >
                    <option value="target">Target Goal</option>
                    <option value="habit">Habit Goal</option>
                  </select>
                </div>

                {formData.type === 'target' && (
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Target Value</label>
                      <input
                        type="number"
                        value={formData.target.value}
                        onChange={(e) => setFormData({
                          ...formData,
                          target: {...formData.target, value: e.target.value}
                        })}
                        className="input w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                      <input
                        type="text"
                        value={formData.target.unit}
                        onChange={(e) => setFormData({
                          ...formData,
                          target: {...formData.target, unit: e.target.value}
                        })}
                        className="input w-full"
                        placeholder="kg, km, etc."
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Deadline</label>
                      <input
                        type="date"
                        value={formData.target.deadline}
                        onChange={(e) => setFormData({
                          ...formData,
                          target: {...formData.target, deadline: e.target.value}
                        })}
                        className="input w-full"
                      />
                    </div>
                  </div>
                )}

                {formData.type === 'habit' && (
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Frequency</label>
                      <select
                        value={formData.habit.frequency}
                        onChange={(e) => setFormData({
                          ...formData,
                          habit: {...formData.habit, frequency: e.target.value}
                        })}
                        className="input w-full"
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Target</label>
                      <input
                        type="number"
                        value={formData.habit.target}
                        onChange={(e) => setFormData({
                          ...formData,
                          habit: {...formData.habit, target: e.target.value}
                        })}
                        className="input w-full"
                        placeholder="e.g., 3 times"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                    className="input w-full"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isPublic"
                    checked={formData.isPublic}
                    onChange={(e) => setFormData({...formData, isPublic: e.target.checked})}
                    className="mr-2"
                  />
                  <label htmlFor="isPublic" className="text-sm text-gray-700">Make this goal public</label>
                </div>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="btn btn-outline flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary flex-1"
                  >
                    {loading ? 'Creating...' : 'Create Goal'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SmartGoalSettingPage; 