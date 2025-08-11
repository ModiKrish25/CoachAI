import api from './auth';

export const sendMessage = async ({ message }) => {
  const response = await api.post('/chat/message', { message });
  return response.data;
};

export const getWorkoutRecommendations = async ({ message }) => {
  const response = await api.post('/chat/recommend-workout', { message });
  return response.data;
};

export const getNutritionAdvice = async ({ message }) => {
  const response = await api.post('/chat/nutrition-advice', { message });
  return response.data;
};

export const getProgressInsights = async ({ message }) => {
  const response = await api.get('/chat/progress-insights');
  return response.data;
};