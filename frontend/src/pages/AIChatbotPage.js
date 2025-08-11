import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Send, Bot, User, Loader2, Sparkles, Target, Dumbbell, TrendingUp, Heart, Zap, Brain } from 'lucide-react';
import toast from 'react-hot-toast';
import { sendMessage, getWorkoutRecommendations, getNutritionAdvice, getProgressInsights } from '../api/chat';

const AIChatbotPage = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatType, setChatType] = useState('general');
  const messagesEndRef = useRef(null);

  const quickActions = [
    { 
      label: 'Workout Plan', 
      icon: Dumbbell, 
      action: 'Create a workout plan for me',
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    { 
      label: 'Nutrition Tips', 
      icon: Target, 
      action: 'Give me nutrition advice',
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    },
    { 
      label: 'Progress Analysis', 
      icon: TrendingUp, 
      action: 'Analyze my progress',
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700'
    },
    { 
      label: 'Motivation', 
      icon: Sparkles, 
      action: 'I need motivation',
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700'
    }
  ];

  useEffect(() => {
    // Add welcome message
    setMessages([
      {
        id: 1,
        type: 'ai',
        content: `Hello ${user.name || 'there'}! I'm your AI fitness coach. I can help you with workout plans, nutrition guidance, progress tracking, and motivation. What would you like to work on today?`,
        timestamp: new Date()
      }
    ]);
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async (message = inputMessage) => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      let response;
      
      if (message.toLowerCase().includes('workout') || message.toLowerCase().includes('exercise')) {
        response = await getWorkoutRecommendations({ message });
      } else if (message.toLowerCase().includes('nutrition') || message.toLowerCase().includes('diet') || message.toLowerCase().includes('food')) {
        response = await getNutritionAdvice({ message });
      } else if (message.toLowerCase().includes('progress') || message.toLowerCase().includes('analysis')) {
        response = await getProgressInsights({ message });
      } else {
        response = await sendMessage({ message });
      }

      let content;
      
      // Handle different response types
      if (response.data.advice) {
        // Handle nutrition advice object
        const advice = response.data.advice;
        content = `Nutrition Advice:
Daily Calories: ${advice.dailyCalories}
Protein: ${advice.protein}g
Carbs: ${advice.carbs}g
Fats: ${advice.fats}g

Recommendations:
${advice.recommendations.map(rec => `• ${rec}`).join('\n') || 'No specific recommendations'}

Meal Plan:
${advice.mealPlan.map(meal => `${meal.meal}: ${meal.foods.join(', ')} (${meal.calories} calories)`).join('\n') || 'No meal plan available'}`;
      } else if (response.data.recommendation) {
        // Handle workout recommendation
        const recommendation = response.data.recommendation;
        content = `Workout Recommendation: ${recommendation.title}
Description: ${recommendation.description}
Type: ${recommendation.type}
Difficulty: ${recommendation.difficulty}
Duration: ${recommendation.estimatedDuration} minutes

Exercises:
${recommendation.exercises.map(ex => `• ${ex.name}: ${ex.sets} sets, ${ex.reps || ex.duration}${ex.reps ? ' reps' : ' seconds'}`).join('\n') || 'No exercises listed'}`;
      } else if (response.data.insights) {
        // Handle progress insights
        const insights = response.data.insights;
        content = `Progress Insights:
Current Streak: ${insights.currentStreak} days
Total Workouts: ${insights.totalWorkouts}
Total Time: ${insights.totalTime} minutes

Recommendations:
${insights.recommendations.map(rec => `• ${rec}`).join('\n') || 'No recommendations'}`;
      } else {
        // Handle general message
        content = response.data.response.message || 'I\'m sorry, I couldn\'t process your request.';
      }

      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: content,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      const errorMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: "I'm sorry, I'm having trouble processing your request right now. Please try again in a moment.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      toast.error('Failed to get response from AI');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (action) => {
    handleSendMessage(action.action);
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Modern Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 rounded-3xl mb-6 shadow-2xl">
            <Bot className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-black bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent mb-4">
            AI Fitness Coach
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Your intelligent fitness companion for personalized workouts, nutrition guidance, and motivation
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          {/* Enhanced Sidebar */}
          <div className="xl:col-span-1 space-y-6">
            {/* Quick Actions */}
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6">
              <div className="flex items-center mb-6">
                <div className="w-10 h-10 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center mr-3">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Quick Actions</h2>
              </div>
              
              <div className="space-y-4">
                {quickActions.map((action, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickAction(action)}
                    className="w-full group relative overflow-hidden"
                  >
                    <div className="relative p-4 rounded-2xl bg-gradient-to-r from-white to-gray-50 border border-gray-200 hover:border-gray-300 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-r ${action.color} flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                          <action.icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 text-left">
                          <span className={`text-base font-bold ${action.textColor} block mb-1`}>
                            {action.label}
                          </span>
                          <span className="text-xs text-gray-500">
                            Get personalized advice
                          </span>
                        </div>
                      </div>
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* User Stats Card */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl shadow-2xl p-6 text-white">
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center mr-3">
                  <Heart className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-lg font-bold">Your Progress</h3>
              </div>
              
              <div className="space-y-4">
                <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-white/80 text-sm">Current Streak</span>
                    <span className="font-bold text-2xl">{user.stats.currentStreak || 0}</span>
                  </div>
                  <span className="text-white/60 text-xs">days</span>
                </div>
                
                <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-white/80 text-sm">Total Workouts</span>
                    <span className="font-bold text-2xl">{user.stats.totalWorkouts || 0}</span>
                  </div>
                  <span className="text-white/60 text-xs">completed</span>
                </div>
                
                <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-white/80 text-sm">Fitness Level</span>
                    <span className="font-bold text-lg">{user.profile.fitnessLevel || 'Beginner'}</span>
                  </div>
                  <span className="text-white/60 text-xs">current level</span>
                </div>
              </div>
            </div>

            {/* Chat Modes */}
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6">
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center mr-3">
                  <Brain className="w-4 h-4 text-white" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Chat Modes</h3>
              </div>
              
              <div className="space-y-3">
                {[
                  { id: 'general', label: 'General Coaching', icon: Bot, color: 'from-indigo-500 to-purple-500' },
                  { id: 'workout', label: 'Workout Planning', icon: Dumbbell, color: 'from-green-500 to-emerald-500' },
                  { id: 'nutrition', label: 'Nutrition Advice', icon: Target, color: 'from-orange-500 to-red-500' }
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setChatType(mode.id)}
                    className={`w-full p-3 rounded-2xl text-sm transition-all duration-300 flex items-center font-medium ${
                      chatType === mode.id 
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg transform scale-105' 
                        : 'text-gray-700 hover:bg-white/80 hover:shadow-md hover:scale-105'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center mr-3 ${
                      chatType === mode.id ? 'bg-white/20' : `bg-gradient-to-r ${mode.color}`
                    }`}>
                      <mode.icon className={`w-4 h-4 ${chatType === mode.id ? 'text-white' : 'text-white'}`} />
                    </div>
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Enhanced Chat Interface */}
          <div className="xl:col-span-4">
            <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 h-[750px] flex flex-col overflow-hidden">
              {/* Modern Chat Header */}
              <div className="p-6 border-b border-gray-200/50 bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                      <Bot className="w-7 h-7 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-xl">AI Fitness Coach</h3>
                      <p className="text-indigo-100 text-sm">Always here to help you reach your goals</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2 bg-white/20 px-3 py-2 rounded-xl backdrop-blur-sm">
                      <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium">Online</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Messages */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gradient-to-b from-gray-50/30 to-white/30">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`flex items-start space-x-4 max-w-xs lg:max-w-lg xl:max-w-xl ${
                      message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                    }`}>
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg ${
                        message.type === 'user' 
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600' 
                          : 'bg-gradient-to-r from-cyan-600 to-blue-600'
                      }`}>
                        {message.type === 'user' ? (
                          <User className="w-6 h-6 text-white" />
                        ) : (
                          <Bot className="w-6 h-6 text-white" />
                        )}
                      </div>
                      <div className={`rounded-3xl px-6 py-4 shadow-xl max-w-full ${
                        message.type === 'user'
                          ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white'
                          : 'bg-white text-gray-800 border border-gray-200/50'
                      }`}>
                        <div className={`text-sm leading-relaxed ${
                          message.type === 'user' 
                            ? 'text-white' 
                            : 'text-gray-800'
                        }`}>
                          {message.content.split('\n').map((line, index) => (
                            <div key={index} className="mb-3 last:mb-0">
                              {line.startsWith('•') ? (
                                <div className="flex items-start">
                                  <span className="mr-3 text-indigo-400 text-lg">•</span>
                                  <span className="flex-1">{line.substring(1)}</span>
                                </div>
                              ) : line.startsWith('-') ? (
                                <div className="flex items-start">
                                  <span className="mr-3 text-gray-400 text-lg">-</span>
                                  <span className="flex-1">{line.substring(1)}</span>
                                </div>
                              ) : line.includes(':') && line.split(':').length === 2 ? (
                                <div className="mb-2">
                                  <span className="font-bold text-indigo-600">{line.split(':')[0]}:</span>
                                  <span className="ml-2">{line.split(':')[1]}</span>
                                </div>
                              ) : (
                                <div>{line}</div>
                              )}
                            </div>
                          ))}
                        </div>
                        <div className={`text-xs mt-4 pt-3 border-t ${
                          message.type === 'user' 
                            ? 'text-indigo-200 border-indigo-400/30' 
                            : 'text-gray-500 border-gray-200'
                        }`}>
                          {formatTime(message.timestamp)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="flex justify-start">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg">
                        <Bot className="w-6 h-6 text-white" />
                      </div>
                      <div className="bg-white rounded-3xl px-6 py-4 shadow-xl border border-gray-200/50">
                        <div className="flex items-center space-x-4">
                          <Loader2 className="w-6 h-6 animate-spin text-cyan-600" />
                          <span className="text-sm font-medium text-gray-700">AI is thinking...</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Enhanced Input */}
              <div className="p-6 border-t border-gray-200/50 bg-white/50 backdrop-blur-sm">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex space-x-4"
                >
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      placeholder="Ask me anything about fitness, workouts, or nutrition..."
                      className="w-full px-6 py-5 rounded-3xl border-2 border-gray-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition-all duration-300 bg-white/80 backdrop-blur-sm text-gray-800 placeholder-gray-500 text-base font-medium shadow-lg"
                      disabled={loading}
                    />
                    {inputMessage.length > 0 && (
                      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-xs text-gray-400 bg-white/80 px-2 py-1 rounded-full">
                        {inputMessage.length}/500
                      </div>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={loading || !inputMessage.trim()}
                    className="px-8 py-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-3xl hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-xl hover:shadow-2xl flex items-center space-x-3 font-bold hover:scale-105"
                  >
                    <Send className="w-5 h-5" />
                    <span className="text-base">Send</span>
                  </button>
                </form>
                <div className="mt-4 text-xs text-gray-500 text-center">
                  Press Enter to send • Use quick actions for faster responses
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatbotPage;