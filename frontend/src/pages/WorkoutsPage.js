import React from 'react';
import { Dumbbell, Plus, Play, Clock, Target } from 'lucide-react';

const WorkoutsPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Workouts</h1>
            <p className="text-gray-600 mt-2">Create and track your workouts</p>
          </div>
          <button className="btn btn-primary flex items-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>New Workout</span>
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                <Dumbbell className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Upper Body Strength</h3>
                <p className="text-sm text-gray-600">Strength Training</p>
              </div>
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="w-4 h-4 mr-1" />
                <span>45 min</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Target className="w-4 h-4 mr-1" />
                <span>8 exercises</span>
              </div>
            </div>
            <button className="btn btn-primary w-full flex items-center justify-center space-x-2">
              <Play className="w-4 h-4" />
              <span>Start Workout</span>
            </button>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                <Dumbbell className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Cardio Blast</h3>
                <p className="text-sm text-gray-600">Cardio</p>
              </div>
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="w-4 h-4 mr-1" />
                <span>30 min</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Target className="w-4 h-4 mr-1" />
                <span>6 exercises</span>
              </div>
            </div>
            <button className="btn btn-primary w-full flex items-center justify-center space-x-2">
              <Play className="w-4 h-4" />
              <span>Start Workout</span>
            </button>
          </div>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center mb-4">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                <Dumbbell className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Yoga Flow</h3>
                <p className="text-sm text-gray-600">Flexibility</p>
              </div>
            </div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="w-4 h-4 mr-1" />
                <span>60 min</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Target className="w-4 h-4 mr-1" />
                <span>12 poses</span>
              </div>
            </div>
            <button className="btn btn-primary w-full flex items-center justify-center space-x-2">
              <Play className="w-4 h-4" />
              <span>Start Workout</span>
            </button>
          </div>
        </div>
        
        <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Workout History</h2>
          <p className="text-gray-600">Workout history and analytics coming soon...</p>
        </div>
      </div>
    </div>
  );
};

export default WorkoutsPage; 