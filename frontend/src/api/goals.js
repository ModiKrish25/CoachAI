import api from './auth';

// Goals API functions
export const goalsAPI = {
  // Create a new goal
  createGoal: async (goalData) => {
    const response = await api.post('/goals', goalData);
    return response.data;
  },

  // Get all goals for user
  getGoals: async (params = {}) => {
    const response = await api.get('/goals', { params });
    return response.data;
  },

  // Get single goal
  getGoal: async (goalId) => {
    const response = await api.get(`/goals/${goalId}`);
    return response.data;
  },

  // Update goal
  updateGoal: async (goalId, goalData) => {
    const response = await api.put(`/goals/${goalId}`, goalData);
    return response.data;
  },

  // Delete goal
  deleteGoal: async (goalId) => {
    const response = await api.delete(`/goals/${goalId}`);
    return response.data;
  },

  // Update goal progress
  updateProgress: async (goalId, progressData) => {
    const response = await api.put(`/goals/${goalId}/progress`, progressData);
    return response.data;
  },

  // Add milestone to goal
  addMilestone: async (goalId, milestoneData) => {
    const response = await api.post(`/goals/${goalId}/milestones`, milestoneData);
    return response.data;
  },

  // Get goal analytics
  getGoalAnalytics: async (params = {}) => {
    const response = await api.get('/goals/analytics', { params });
    return response.data;
  },

  // Get public goals
  getPublicGoals: async (params = {}) => {
    const response = await api.get('/goals/public', { params });
    return response.data;
  },
};

// Goal utility functions
export const goalUtils = {
  // Calculate progress percentage
  calculateProgress: (goal) => {
    if (goal.type === 'target') {
      if (!goal.target.value) return 0;
      const progress = (goal.target.currentValue / goal.target.value) * 100;
      return Math.min(Math.max(progress, 0), 100);
    } else if (goal.type === 'habit') {
      if (!goal.habit.targetDays) return 0;
      const progress = (goal.habit.completedDays / goal.habit.targetDays) * 100;
      return Math.min(Math.max(progress, 0), 100);
    }
    return 0;
  },

  // Get goal status color
  getStatusColor: (status) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'completed':
        return 'text-blue-600 bg-blue-100';
      case 'paused':
        return 'text-yellow-600 bg-yellow-100';
      case 'abandoned':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  },

  // Get priority color
  getPriorityColor: (priority) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'low':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  },

  // Get category icon
  getCategoryIcon: (category) => {
    switch (category) {
      case 'weight-loss':
        return 'fa-weight-scale';
      case 'muscle-gain':
        return 'fa-dumbbell';
      case 'endurance':
        return 'fa-heart-pulse';
      case 'strength':
        return 'fa-fire';
      case 'flexibility':
        return 'fa-person-walking';
      case 'general-fitness':
        return 'fa-person-running';
      case 'sports-specific':
        return 'fa-futbol';
      case 'nutrition':
        return 'fa-apple-alt';
      case 'mental-health':
        return 'fa-brain';
      default:
        return 'fa-target';
    }
  },

  // Format deadline
  formatDeadline: (deadline) => {
    const date = new Date(deadline);
    const now = new Date();
    const diffTime = date - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return `${Math.abs(diffDays)} days overdue`;
    } else if (diffDays === 0) {
      return 'Due today';
    } else if (diffDays === 1) {
      return 'Due tomorrow';
    } else if (diffDays <= 7) {
      return `Due in ${diffDays} days`;
    } else {
      return date.toLocaleDateString();
    }
  },

  // Check if goal is overdue
  isOverdue: (deadline) => {
    return new Date() > new Date(deadline);
  },

  // Get days remaining
  getDaysRemaining: (deadline) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  },
};

export const getGoals = goalsAPI.getGoals;
export const createGoal = goalsAPI.createGoal;
export const updateGoalProgress = goalsAPI.updateProgress; 