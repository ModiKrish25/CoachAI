import api from './auth';

// Workouts API functions
export const workoutsAPI = {
  // Create a new workout
  createWorkout: async (workoutData) => {
    const response = await api.post('/workouts', workoutData);
    return response.data;
  },

  // Get all workouts for user
  getWorkouts: async (params = {}) => {
    const response = await api.get('/workouts', { params });
    return response.data;
  },

  // Get single workout
  getWorkout: async (workoutId) => {
    const response = await api.get(`/workouts/${workoutId}`);
    return response.data;
  },

  // Update workout
  updateWorkout: async (workoutId, workoutData) => {
    const response = await api.put(`/workouts/${workoutId}`, workoutData);
    return response.data;
  },

  // Delete workout
  deleteWorkout: async (workoutId) => {
    const response = await api.delete(`/workouts/${workoutId}`);
    return response.data;
  },

  // Start workout
  startWorkout: async (workoutId) => {
    const response = await api.put(`/workouts/${workoutId}/start`);
    return response.data;
  },

  // Complete workout
  completeWorkout: async (workoutId, completionData) => {
    const response = await api.put(`/workouts/${workoutId}/complete`, completionData);
    return response.data;
  },

  // Update exercise in workout
  updateExercise: async (workoutId, exerciseId, exerciseData) => {
    const response = await api.put(`/workouts/${workoutId}/exercises/${exerciseId}`, exerciseData);
    return response.data;
  },

  // Get workout analytics
  getWorkoutAnalytics: async (params = {}) => {
    const response = await api.get('/workouts/analytics', { params });
    return response.data;
  },

  // Get workout templates
  getWorkoutTemplates: async (params = {}) => {
    const response = await api.get('/workouts/templates', { params });
    return response.data;
  },

  // Get public workouts
  getPublicWorkouts: async (params = {}) => {
    const response = await api.get('/workouts/public', { params });
    return response.data;
  },
};

export const getWorkouts = workoutsAPI.getWorkouts;
export const createWorkout = workoutsAPI.createWorkout;
export const startWorkout = workoutsAPI.startWorkout;
export const completeWorkout = workoutsAPI.completeWorkout;

// Workout utility functions
export const workoutUtils = {
  // Get workout status color
  getStatusColor: (status) => {
    switch (status) {
      case 'planned':
        return 'text-blue-600 bg-blue-100';
      case 'in-progress':
        return 'text-yellow-600 bg-yellow-100';
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  },

  // Get workout type icon
  getTypeIcon: (type) => {
    switch (type) {
      case 'strength':
        return 'fa-dumbbell';
      case 'cardio':
        return 'fa-heart-pulse';
      case 'flexibility':
        return 'fa-person-walking';
      case 'hiit':
        return 'fa-fire';
      case 'circuit':
        return 'fa-sync';
      case 'yoga':
        return 'fa-om';
      case 'pilates':
        return 'fa-spa';
      case 'sports':
        return 'fa-futbol';
      default:
        return 'fa-dumbbell';
    }
  },

  // Get difficulty color
  getDifficultyColor: (difficulty) => {
    switch (difficulty) {
      case 'beginner':
        return 'text-green-600 bg-green-100';
      case 'intermediate':
        return 'text-yellow-600 bg-yellow-100';
      case 'advanced':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  },

  // Format duration
  formatDuration: (minutes) => {
    if (minutes < 60) {
      return `${minutes} min`;
    } else {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours}h ${mins}min`;
    }
  },

  // Calculate total volume
  calculateTotalVolume: (exercises) => {
    return exercises.reduce((total, exercise) => {
      if (exercise.completed && exercise.reps && exercise.weight) {
        return total + (exercise.reps * exercise.weight);
      }
      return total;
    }, 0);
  },

  // Calculate total reps
  calculateTotalReps: (exercises) => {
    return exercises.reduce((total, exercise) => {
      if (exercise.completed && exercise.reps) {
        return total + exercise.reps;
      }
      return total;
    }, 0);
  },

  // Get workout intensity
  getIntensity: (averageHeartRate) => {
    if (!averageHeartRate) return null;
    
    const maxHR = 220 - 30; // Rough estimate
    const intensity = (averageHeartRate / maxHR) * 100;
    
    if (intensity < 50) return 'low';
    if (intensity < 70) return 'moderate';
    if (intensity < 85) return 'high';
    return 'very-high';
  },

  // Check if workout is overdue
  isOverdue: (scheduledDate) => {
    return new Date() > new Date(scheduledDate);
  },

  // Format scheduled date
  formatScheduledDate: (scheduledDate) => {
    const date = new Date(scheduledDate);
    const now = new Date();
    const diffTime = date - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return `${Math.abs(diffDays)} days ago`;
    } else if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Tomorrow';
    } else if (diffDays <= 7) {
      return `In ${diffDays} days`;
    } else {
      return date.toLocaleDateString();
    }
  },

  // Get exercise status color
  getExerciseStatusColor: (completed) => {
    return completed ? 'text-green-600 bg-green-100' : 'text-gray-600 bg-gray-100';
  },

  // Format exercise details
  formatExerciseDetails: (exercise) => {
    const details = [];
    
    if (exercise.sets) details.push(`${exercise.sets} sets`);
    if (exercise.reps) details.push(`${exercise.reps} reps`);
    if (exercise.weight) details.push(`${exercise.weight} kg`);
    if (exercise.duration) details.push(`${exercise.duration}s`);
    if (exercise.distance) details.push(`${exercise.distance}m`);
    
    return details.join(' • ');
  },
}; 