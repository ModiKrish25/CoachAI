const mongoose = require('mongoose');

const exerciseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Exercise name is required'],
    trim: true
  },
  category: {
    type: String,
    enum: ['strength', 'cardio', 'flexibility', 'balance', 'sports'],
    required: true
  },
  muscleGroups: [{
    type: String,
    enum: [
      'chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms',
      'abs', 'obliques', 'glutes', 'quadriceps', 'hamstrings', 'calves',
      'full-body', 'core', 'upper-body', 'lower-body'
    ]
  }],
  equipment: [{
    type: String,
    enum: [
      'bodyweight', 'dumbbells', 'barbell', 'kettlebell', 'resistance-bands',
      'treadmill', 'elliptical', 'bike', 'rower', 'bench', 'pull-up-bar',
      'yoga-mat', 'foam-roller', 'medicine-ball', 'stability-ball'
    ]
  }],
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  instructions: String,
  videoUrl: String,
  imageUrl: String
});

const setSchema = new mongoose.Schema({
  exercise: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Exercise',
    required: true
  },
  reps: {
    type: Number,
    min: [0, 'Reps cannot be negative']
  },
  weight: {
    type: Number,
    min: [0, 'Weight cannot be negative']
  },
  duration: {
    type: Number, // in seconds
    min: [0, 'Duration cannot be negative']
  },
  distance: {
    type: Number, // in meters
    min: [0, 'Distance cannot be negative']
  },
  restTime: {
    type: Number, // in seconds
    default: 60
  },
  notes: String,
  completed: {
    type: Boolean,
    default: false
  }
});

const workoutSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Workout title is required'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  type: {
    type: String,
    enum: ['strength', 'cardio', 'flexibility', 'hiit', 'circuit', 'yoga', 'pilates', 'sports'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced'],
    default: 'beginner'
  },
  estimatedDuration: {
    type: Number, // in minutes
    min: [5, 'Workout must be at least 5 minutes'],
    max: [300, 'Workout cannot exceed 300 minutes']
  },
  actualDuration: {
    type: Number, // in minutes
    min: [0, 'Duration cannot be negative']
  },
  status: {
    type: String,
    enum: ['planned', 'in-progress', 'completed', 'cancelled'],
    default: 'planned'
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  completedDate: Date,
  exercises: [setSchema],
  warmup: {
    duration: {
      type: Number, // in minutes
      default: 5
    },
    exercises: [String]
  },
  cooldown: {
    duration: {
      type: Number, // in minutes
      default: 5
    },
    exercises: [String]
  },
  performance: {
    totalVolume: {
      type: Number, // total weight lifted
      default: 0
    },
    totalReps: {
      type: Number,
      default: 0
    },
    averageHeartRate: {
      type: Number,
      min: [0, 'Heart rate cannot be negative']
    },
    maxHeartRate: {
      type: Number,
      min: [0, 'Heart rate cannot be negative']
    },
    caloriesBurned: {
      type: Number,
      min: [0, 'Calories cannot be negative']
    },
    rating: {
      type: Number,
      min: [1, 'Rating must be at least 1'],
      max: [10, 'Rating cannot exceed 10']
    }
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes cannot exceed 1000 characters']
  },
  tags: [{
    type: String,
    trim: true
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  template: {
    type: Boolean,
    default: false
  },
  source: {
    type: String,
    enum: ['user-created', 'ai-generated', 'template', 'imported'],
    default: 'user-created'
  }
}, {
  timestamps: true
});

// Index for better query performance
workoutSchema.index({ user: 1, status: 1 });
workoutSchema.index({ scheduledDate: 1 });
workoutSchema.index({ type: 1 });
workoutSchema.index({ 'exercises.exercise': 1 });

// Calculate total volume
workoutSchema.methods.calculateTotalVolume = function() {
  return this.exercises.reduce((total, set) => {
    if (set.completed && set.reps && set.weight) {
      return total + (set.reps * set.weight);
    }
    return total;
  }, 0);
};

// Calculate total reps
workoutSchema.methods.calculateTotalReps = function() {
  return this.exercises.reduce((total, set) => {
    if (set.completed && set.reps) {
      return total + set.reps;
    }
    return total;
  }, 0);
};

// Get workout intensity
workoutSchema.methods.getIntensity = function() {
  if (!this.performance.averageHeartRate) return null;
  
  // Simple intensity calculation based on heart rate
  const maxHR = 220 - 30; // Rough estimate, should be personalized
  const intensity = (this.performance.averageHeartRate / maxHR) * 100;
  
  if (intensity < 50) return 'low';
  if (intensity < 70) return 'moderate';
  if (intensity < 85) return 'high';
  return 'very-high';
};

// Check if workout is overdue
workoutSchema.methods.isOverdue = function() {
  return new Date() > this.scheduledDate && this.status === 'planned';
};

// Get workout duration
workoutSchema.methods.getDuration = function() {
  return this.actualDuration || this.estimatedDuration;
};

// Pre-save middleware to update performance metrics
workoutSchema.pre('save', function(next) {
  if (this.status === 'completed') {
    this.performance.totalVolume = this.calculateTotalVolume();
    this.performance.totalReps = this.calculateTotalReps();
    this.completedDate = new Date();
  }
  next();
});

// Static method to get workout statistics
workoutSchema.statics.getUserStats = async function(userId) {
  const stats = await this.aggregate([
    { $match: { user: mongoose.Types.ObjectId(userId), status: 'completed' } },
    {
      $group: {
        _id: null,
        totalWorkouts: { $sum: 1 },
        totalDuration: { $sum: '$actualDuration' },
        totalVolume: { $sum: '$performance.totalVolume' },
        totalReps: { $sum: '$performance.totalReps' },
        totalCalories: { $sum: '$performance.caloriesBurned' },
        averageRating: { $avg: '$performance.rating' }
      }
    }
  ]);
  
  return stats[0] || {
    totalWorkouts: 0,
    totalDuration: 0,
    totalVolume: 0,
    totalReps: 0,
    totalCalories: 0,
    averageRating: 0
  };
};

module.exports = mongoose.model('Workout', workoutSchema); 