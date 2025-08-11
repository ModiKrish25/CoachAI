import React from 'react';
import { Target, Plus } from 'lucide-react';

const GoalsPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Goals</h1>
            <p className="text-gray-600 mt-2">Track and manage your fitness goals</p>
          </div>
          <button className="btn btn-primary flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>New Goal</span>
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                <Target className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Lose 10kg</h3>
                <p className="text-sm text-gray-600">Weight Loss</p>
              </div>
            </div>
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Progress</span>
                <span className="text-gray-900">60%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill bg-blue-600" style={{ width: '60%' }}></div>
              </div>
            </div>
            <p className="text-sm text-gray-600">Target: 10kg • Current: 6kg</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                <Target className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Run 5km</h3>
                <p className="text-sm text-gray-600">Endurance</p>
              </div>
            </div>
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Progress</span>
                <span className="text-gray-900">80%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill bg-green-600" style={{ width: '80%' }}></div>
              </div>
            </div>
            <p className="text-sm text-gray-600">Target: 5km • Current: 4km</p>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Workout 3x/week</h3>
                <p className="text-sm text-gray-600">Habit</p>
              </div>
            </div>
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">Progress</span>
                <span className="text-gray-900">90%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill bg-purple-600" style={{ width: '90%' }}></div>
              </div>
            </div>
            <p className="text-sm text-gray-600">This week: 2/3 workouts</p>
          </div>
        </div>
        
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Goal Analytics</h2>
          <p className="text-gray-600">Goal analytics and insights coming soon...</p>
        </div>
      </div>
    </div>
  );
};

export default GoalsPage; 