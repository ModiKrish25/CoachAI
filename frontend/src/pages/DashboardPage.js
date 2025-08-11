import React, { useState } from 'react';
import { BarChart3, Target, Dumbbell, MessageCircle, Activity, TrendingUp, X } from 'lucide-react';
import AIChatbotPage from './AIChatbotPage';

const DashboardPage = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 py-8 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Welcome back, Athlete! 🏋️‍♂️</h1>
          <p className="text-gray-600 mt-2">Here's a quick overview of your fitness journey and tools to help you reach your goals.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Workouts</p>
                <p className="text-2xl font-bold text-gray-900">24</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                <Target className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Active Goals</p>
                <p className="text-2xl font-bold text-gray-900">5</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mr-4">
                <Dumbbell className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Current Streak</p>
                <p className="text-2xl font-bold text-gray-900">7 days</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mr-4">
                <MessageCircle className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">AI Coach</p>
                <p className="text-2xl font-bold text-gray-900">Online</p>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Links</h2>
            <div className="flex flex-wrap gap-4">
              <a href="/smart-goals" className="btn btn-outline flex items-center space-x-2">
                <Target className="w-4 h-4" /> <span>Smart Goals</span>
              </a>
              <a href="/custom-workouts" className="btn btn-outline flex items-center space-x-2">
                <Dumbbell className="w-4 h-4" /> <span>Custom Workouts</span>
              </a>
              <a href="/progress" className="btn btn-outline flex items-center space-x-2">
                <TrendingUp className="w-4 h-4" /> <span>Progress</span>
              </a>
              <a href="/activity" className="btn btn-outline flex items-center space-x-2">
                <Activity className="w-4 h-4" /> <span>Activity</span>
              </a>
              <a href="/profile" className="btn btn-outline flex items-center space-x-2">
                <BarChart3 className="w-4 h-4" /> <span>Profile</span>
              </a>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
            <ul className="text-gray-700 space-y-2">
              <li>🏃‍♂️ Completed "Cardio Blast" workout - <span className="text-xs text-gray-500">Today</span></li>
              <li>🎯 Set new goal: "Run 5km in 30 minutes" - <span className="text-xs text-gray-500">Yesterday</span></li>
              <li>🍎 Logged nutrition for breakfast - <span className="text-xs text-gray-500">Yesterday</span></li>
              <li>💬 Chatted with AI Coach - <span className="text-xs text-gray-500">2 days ago</span></li>
            </ul>
          </div>
        </div>
      </div>
      {/* Floating ChatBot Icon */}
      <button
        className="fixed bottom-6 right-6 z-50 bg-gradient-to-br from-blue-600 to-purple-600 text-white rounded-full shadow-lg w-16 h-16 flex items-center justify-center hover:scale-105 transition-transform"
        onClick={() => setIsChatOpen(true)}
        aria-label="Open AI Chatbot"
      >
        <MessageCircle className="w-8 h-8" />
      </button>
      {/* ChatBot Modal */}
      {isChatOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg mx-auto p-0 flex flex-col relative animate-fade-in-up">
            <button
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-700"
              onClick={() => setIsChatOpen(false)}
              aria-label="Close Chatbot"
            >
              <X className="w-6 h-6" />
            </button>
            <div className="h-[70vh] overflow-y-auto rounded-b-lg">
              <AIChatbotPage />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage; 