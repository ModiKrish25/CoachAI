import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { BarChart3, TrendingUp, Target, Calendar, Award, Activity, Weight, Heart, Zap } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import toast from 'react-hot-toast';

const ProgressAnalysisPage = () => {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState('30d');
  const [loading, setLoading] = useState(false);
  const [progressData, setProgressData] = useState({
    weight: [],
    workouts: [],
    calories: [],
    steps: [],
    sleep: []
  });

  // Mock data for demonstration
  const mockWeightData = [
    { date: '2024-01-01', weight: 75 },
    { date: '2024-01-08', weight: 74.5 },
    { date: '2024-01-15', weight: 74.2 },
    { date: '2024-01-22', weight: 73.8 },
    { date: '2024-01-29', weight: 73.5 },
    { date: '2024-02-05', weight: 73.2 },
    { date: '2024-02-12', weight: 72.8 }
  ];

  const mockWorkoutData = [
    { date: '2024-01-01', duration: 45, calories: 320 },
    { date: '2024-01-03', duration: 60, calories: 450 },
    { date: '2024-01-05', duration: 30, calories: 220 },
    { date: '2024-01-08', duration: 75, calories: 550 },
    { date: '2024-01-10', duration: 45, calories: 330 },
    { date: '2024-01-12', duration: 90, calories: 680 },
    { date: '2024-01-15', duration: 60, calories: 440 }
  ];

  const mockStepsData = [
    { date: '2024-01-01', steps: 8500 },
    { date: '2024-01-02', steps: 9200 },
    { date: '2024-01-03', steps: 7800 },
    { date: '2024-01-04', steps: 10500 },
    { date: '2024-01-05', steps: 8900 },
    { date: '2024-01-06', steps: 11200 },
    { date: '2024-01-07', steps: 7600 }
  ];

  const mockSleepData = [
    { date: '2024-01-01', hours: 7.5, quality: 85 },
    { date: '2024-01-02', hours: 8.0, quality: 90 },
    { date: '2024-01-03', hours: 6.5, quality: 70 },
    { date: '2024-01-04', hours: 7.8, quality: 88 },
    { date: '2024-01-05', hours: 8.2, quality: 92 },
    { date: '2024-01-06', hours: 9.0, quality: 95 },
    { date: '2024-01-07', hours: 7.0, quality: 75 }
  ];

  const workoutTypeData = [
    { name: 'Strength', value: 45, color: '#3B82F6' },
    { name: 'Cardio', value: 30, color: '#10B981' },
    { name: 'Flexibility', value: 15, color: '#8B5CF6' },
    { name: 'HIIT', value: 10, color: '#EF4444' }
  ];

  const insights = [
    {
      title: 'Weight Loss Progress',
      description: 'You\'ve lost 2.2kg in the last 30 days, which is a healthy rate of 0.5kg per week.',
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Workout Consistency',
      description: 'You\'ve completed 85% of your planned workouts this month. Great consistency!',
      icon: Target,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Sleep Quality',
      description: 'Your average sleep quality is 85%, which is excellent for recovery and performance.',
      icon: Heart,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: 'Calorie Burn',
      description: 'You\'ve burned an average of 400 calories per workout, exceeding your target of 350.',
      icon: Zap,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ];

  const achievements = [
    { title: '30-Day Streak', description: 'Completed workouts for 30 consecutive days', icon: Award, unlocked: true },
    { title: 'Weight Goal', description: 'Reached your target weight of 73kg', icon: Target, unlocked: true },
    { title: 'Sleep Master', description: 'Maintained 8+ hours of sleep for 7 days', icon: Heart, unlocked: false },
    { title: 'Calorie Burner', description: 'Burned 10,000 calories in a month', icon: Zap, unlocked: false }
  ];

  useEffect(() => {
    fetchProgressData();
  }, [timeRange]);

  const fetchProgressData = async () => {
    setLoading(true);
    try {
      // In a real app, this would fetch data from the API
      // For now, we'll use mock data
      setTimeout(() => {
        setProgressData({
          weight: mockWeightData,
          workouts: mockWorkoutData,
          calories: mockWorkoutData.map(w => ({ date: w.date, calories: w.calories })),
          steps: mockStepsData,
          sleep: mockSleepData
        });
        setLoading(false);
      }, 1000);
    } catch (error) {
      toast.error('Failed to fetch progress data');
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const calculateStats = () => {
    if (progressData.weight.length === 0) return {};

    const weightChange = progressData.weight[progressData.weight.length - 1].weight - progressData.weight[0].weight;
    const totalWorkouts = progressData.workouts.length;
    const avgCalories = progressData.workouts.reduce((sum, w) => sum + w.calories, 0) / totalWorkouts;
    const avgSteps = progressData.steps.reduce((sum, s) => sum + s.steps, 0) / progressData.steps.length;
    const avgSleep = progressData.sleep.reduce((sum, s) => sum + s.hours, 0) / progressData.sleep.length;

    return {
      weightChange: weightChange.toFixed(1),
      totalWorkouts,
      avgCalories: Math.round(avgCalories),
      avgSteps: Math.round(avgSteps),
      avgSleep: avgSleep.toFixed(1)
    };
  };

  const stats = calculateStats();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Progress Analysis</h1>
          <p className="text-gray-600">Track your fitness journey with detailed analytics and insights</p>
        </div>

        {/* Time Range Selector */}
        <div className="mb-6">
          <div className="flex space-x-2">
            {['7d', '30d', '90d', '1y'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  timeRange === range
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : range === '90d' ? '90 Days' : '1 Year'}
              </button>
            ))}
          </div>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Weight Change</p>
                <p className={`text-2xl font-bold ${stats.weightChange < 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {stats.weightChange}kg
                </p>
              </div>
              <Weight className="w-8 h-8 text-gray-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Workouts</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalWorkouts}</p>
              </div>
              <Activity className="w-8 h-8 text-gray-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Calories</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avgCalories}</p>
              </div>
              <Zap className="w-8 h-8 text-gray-400" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Steps</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avgSteps?.toLocaleString()}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-gray-400" />
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Weight Progress */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Weight Progress</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={progressData.weight}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={formatDate} />
                <YAxis />
                <Tooltip labelFormatter={formatDate} />
                <Line type="monotone" dataKey="weight" stroke="#3B82F6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Workout Duration */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Workout Duration</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={progressData.workouts}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={formatDate} />
                <YAxis />
                <Tooltip labelFormatter={formatDate} />
                <Bar dataKey="duration" fill="#10B981" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Steps Tracking */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Steps</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={progressData.steps}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={formatDate} />
                <YAxis />
                <Tooltip labelFormatter={formatDate} />
                <Bar dataKey="steps" fill="#8B5CF6" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Sleep Quality */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sleep Quality</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={progressData.sleep}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={formatDate} />
                <YAxis />
                <Tooltip labelFormatter={formatDate} />
                <Line type="monotone" dataKey="quality" stroke="#F59E0B" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Workout Type Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Workout Type Distribution</h3>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={workoutTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {workoutTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Insights and Achievements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Insights */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Insights</h3>
            <div className="space-y-4">
              {insights.map((insight, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className={`p-2 rounded-lg ${insight.bgColor}`}>
                    <insight.icon className={`w-5 h-5 ${insight.color}`} />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{insight.title}</h4>
                    <p className="text-sm text-gray-600">{insight.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Achievements</h3>
            <div className="space-y-4">
              {achievements.map((achievement, index) => (
                <div key={index} className={`flex items-center space-x-3 p-3 rounded-lg ${
                  achievement.unlocked ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'
                }`}>
                  <div className={`p-2 rounded-lg ${
                    achievement.unlocked ? 'bg-green-100' : 'bg-gray-100'
                  }`}>
                    <achievement.icon className={`w-5 h-5 ${
                      achievement.unlocked ? 'text-green-600' : 'text-gray-400'
                    }`} />
                  </div>
                  <div>
                    <h4 className={`font-medium ${
                      achievement.unlocked ? 'text-green-900' : 'text-gray-500'
                    }`}>{achievement.title}</h4>
                    <p className={`text-sm ${
                      achievement.unlocked ? 'text-green-700' : 'text-gray-400'
                    }`}>{achievement.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressAnalysisPage; 