import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Activity, Footprints, Zap, Clock, Calendar, TrendingUp, Plus, Smartphone, Watch } from 'lucide-react';
import toast from 'react-hot-toast';

const ActivityTrackingPage = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [dailyStats, setDailyStats] = useState({
    steps: 0,
    calories: 0,
    distance: 0,
    activeMinutes: 0
  });
  const [showLogForm, setShowLogForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    type: 'walking',
    duration: '',
    calories: '',
    distance: '',
    steps: '',
    notes: ''
  });

  const activityTypes = [
    { value: 'walking', label: 'Walking', icon: Footprints, color: 'bg-blue-100 text-blue-600' },
    { value: 'running', label: 'Running', icon: Activity, color: 'bg-green-100 text-green-600' },
    { value: 'cycling', label: 'Cycling', icon: TrendingUp, color: 'bg-purple-100 text-purple-600' },
    { value: 'swimming', label: 'Swimming', icon: Activity, color: 'bg-cyan-100 text-cyan-600' },
    { value: 'gym', label: 'Gym Workout', icon: Zap, color: 'bg-orange-100 text-orange-600' },
    { value: 'yoga', label: 'Yoga', icon: Activity, color: 'bg-pink-100 text-pink-600' }
  ];

  const weeklyData = [
    { day: 'Mon', steps: 8500, calories: 320, distance: 6.2 },
    { day: 'Tue', steps: 9200, calories: 350, distance: 6.8 },
    { day: 'Wed', steps: 7800, calories: 290, distance: 5.7 },
    { day: 'Thu', steps: 10500, calories: 400, distance: 7.8 },
    { day: 'Fri', steps: 8900, calories: 340, distance: 6.5 },
    { day: 'Sat', steps: 11200, calories: 430, distance: 8.3 },
    { day: 'Sun', steps: 7600, calories: 280, distance: 5.6 }
  ];

  const deviceConnections = [
    { name: 'Apple Watch', connected: true, lastSync: '2 minutes ago', icon: Watch },
    { name: 'Fitbit Charge 5', connected: false, lastSync: '1 hour ago', icon: Watch },
    { name: 'iPhone Health App', connected: true, lastSync: '5 minutes ago', icon: Smartphone }
  ];

  useEffect(() => {
    fetchActivityData();
  }, []);

  const fetchActivityData = async () => {
    setLoading(true);
    try {
      // Mock data - in real app, fetch from API
      setTimeout(() => {
        setDailyStats({
          steps: 8900,
          calories: 340,
          distance: 6.5,
          activeMinutes: 45
        });
        setActivities([
          {
            id: 1,
            type: 'walking',
            duration: 30,
            calories: 150,
            distance: 2.5,
            steps: 3500,
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
            notes: 'Morning walk in the park'
          },
          {
            id: 2,
            type: 'gym',
            duration: 60,
            calories: 400,
            distance: 0,
            steps: 0,
            timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000),
            notes: 'Upper body strength training'
          }
        ]);
        setLoading(false);
      }, 1000);
    } catch (error) {
      toast.error('Failed to fetch activity data');
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const newActivity = {
        id: Date.now(),
        ...formData,
        timestamp: new Date(),
        duration: Number(formData.duration),
        calories: Number(formData.calories),
        distance: Number(formData.distance),
        steps: Number(formData.steps)
      };
      
      setActivities(prev => [newActivity, ...prev]);
      setFormData({
        type: 'walking',
        duration: '',
        calories: '',
        distance: '',
        steps: '',
        notes: ''
      });
      setShowLogForm(false);
      toast.success('Activity logged successfully!');
    } catch (error) {
      toast.error('Failed to log activity');
    } finally {
      setLoading(false);
    }
  };

  const syncDevice = async (deviceName) => {
    try {
      toast.loading(`Syncing ${deviceName}...`);
      // Mock sync delay
      setTimeout(() => {
        toast.success(`${deviceName} synced successfully!`);
      }, 2000);
    } catch (error) {
      toast.error(`Failed to sync ${deviceName}`);
    }
  };

  const getActivityIcon = (type) => {
    const activity = activityTypes.find(a => a.value === type);
    return activity ? activity.icon : Activity;
  };

  const getActivityColor = (type) => {
    const activity = activityTypes.find(a => a.value === type);
    return activity ? activity.color : 'bg-gray-100 text-gray-600';
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Activity Tracking</h1>
          <p className="text-gray-600">Monitor your daily activity, steps, and workouts</p>
        </div>

        {/* Daily Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Today's Steps</p>
                <p className="text-2xl font-bold text-gray-900">{dailyStats.steps.toLocaleString()}</p>
                <p className="text-sm text-gray-500">Goal: 10,000</p>
              </div>
              <Footprints className="w-8 h-8 text-blue-600" />
            </div>
            <div className="mt-3">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((dailyStats.steps / 10000) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Calories Burned</p>
                <p className="text-2xl font-bold text-gray-900">{dailyStats.calories}</p>
                <p className="text-sm text-gray-500">Goal: 500</p>
              </div>
              <Zap className="w-8 h-8 text-orange-600" />
            </div>
            <div className="mt-3">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-orange-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((dailyStats.calories / 500) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Distance</p>
                <p className="text-2xl font-bold text-gray-900">{dailyStats.distance} km</p>
                <p className="text-sm text-gray-500">Goal: 8 km</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
            <div className="mt-3">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-green-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((dailyStats.distance / 8) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Minutes</p>
                <p className="text-2xl font-bold text-gray-900">{dailyStats.activeMinutes}</p>
                <p className="text-sm text-gray-500">Goal: 60 min</p>
              </div>
              <Clock className="w-8 h-8 text-purple-600" />
            </div>
            <div className="mt-3">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((dailyStats.activeMinutes / 60) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Weekly Activity Chart */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Weekly Activity</h2>
                <button
                  onClick={() => setShowLogForm(true)}
                  className="btn btn-primary flex items-center space-x-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Log Activity</span>
                </button>
              </div>

              <div className="space-y-4">
                {weeklyData.map((day, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <span className="font-medium text-gray-900 w-12">{day.day}</span>
                      <div className="flex items-center space-x-6">
                        <div className="flex items-center space-x-2">
                          <Footprints className="w-4 h-4 text-blue-600" />
                          <span className="text-sm text-gray-600">{day.steps.toLocaleString()} steps</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Zap className="w-4 h-4 text-orange-600" />
                          <span className="text-sm text-gray-600">{day.calories} cal</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <TrendingUp className="w-4 h-4 text-green-600" />
                          <span className="text-sm text-gray-600">{day.distance} km</span>
                        </div>
                      </div>
                    </div>
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${(day.steps / 12000) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Device Connections */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Connected Devices</h2>
              <div className="space-y-3">
                {deviceConnections.map((device, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <device.icon className="w-5 h-5 text-gray-600" />
                      <div>
                        <p className="font-medium text-gray-900">{device.name}</p>
                        <p className="text-sm text-gray-500">{device.lastSync}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${device.connected ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                      <button
                        onClick={() => syncDevice(device.name)}
                        className="text-sm text-blue-600 hover:text-blue-800"
                      >
                        Sync
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Activity Log */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activities</h2>
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-lg ${getActivityColor(activity.type)}`}>
                    {React.createElement(getActivityIcon(activity.type), { className: 'w-5 h-5' })}
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 capitalize">{activity.type}</h3>
                    <p className="text-sm text-gray-500">{formatDate(activity.timestamp)} at {formatTime(activity.timestamp)}</p>
                    {activity.notes && <p className="text-sm text-gray-600">{activity.notes}</p>}
                  </div>
                </div>
                <div className="flex items-center space-x-6 text-sm text-gray-600">
                  {activity.duration > 0 && (
                    <div className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{activity.duration} min</span>
                    </div>
                  )}
                  {activity.calories > 0 && (
                    <div className="flex items-center space-x-1">
                      <Zap className="w-4 h-4" />
                      <span>{activity.calories} cal</span>
                    </div>
                  )}
                  {activity.distance > 0 && (
                    <div className="flex items-center space-x-1">
                      <TrendingUp className="w-4 h-4" />
                      <span>{activity.distance} km</span>
                    </div>
                  )}
                  {activity.steps > 0 && (
                    <div className="flex items-center space-x-1">
                      <Footprints className="w-4 h-4" />
                      <span>{activity.steps.toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {activities.length === 0 && (
              <div className="text-center py-8">
                <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No activities logged yet</h3>
                <p className="text-gray-600 mb-4">Start tracking your activities to see your progress</p>
                <button
                  onClick={() => setShowLogForm(true)}
                  className="btn btn-primary"
                >
                  Log Activity
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Activity Log Form Modal */}
        {showLogForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
              <h2 className="text-xl font-semibold mb-4">Log Activity</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Activity Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                    className="input w-full"
                    required
                  >
                    {activityTypes.map((type) => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
                    <input
                      type="number"
                      value={formData.duration}
                      onChange={(e) => setFormData({...formData, duration: e.target.value})}
                      className="input w-full"
                      min="1"
                      max="480"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Calories</label>
                    <input
                      type="number"
                      value={formData.calories}
                      onChange={(e) => setFormData({...formData, calories: e.target.value})}
                      className="input w-full"
                      min="0"
                      max="2000"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Distance (km)</label>
                    <input
                      type="number"
                      value={formData.distance}
                      onChange={(e) => setFormData({...formData, distance: e.target.value})}
                      className="input w-full"
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Steps</label>
                    <input
                      type="number"
                      value={formData.steps}
                      onChange={(e) => setFormData({...formData, steps: e.target.value})}
                      className="input w-full"
                      min="0"
                      max="50000"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    className="input w-full"
                    rows="3"
                    placeholder="Optional notes about your activity..."
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowLogForm(false)}
                    className="btn btn-outline flex-1"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary flex-1"
                  >
                    {loading ? 'Logging...' : 'Log Activity'}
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

export default ActivityTrackingPage; 