const mongoose = require('mongoose');

const fitnessGoalSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a goal title'],
    trim: true,
    maxlength: [100, 'Goal title cannot be more than 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Please select a goal category'],
    enum: [
      'weight-loss',
      'muscle-gain',
      'endurance',
      'strength',
      'flexibility',
      'general-fitness',
      'sports-specific',
      'nutrition',
      'mental-health'
    ]
  },
  type: {
    type: String,
    required: [true, 'Please select a goal type'],
    enum: ['target', 'habit', 'milestone']
  },
  target: {
    value: {
      type: Number,
      required: function() { return this.type === 'target'; }
    },
    unit: {
      type: String,
      enum: ['kg', 'lbs', 'minutes', 'miles', 'km', 'reps', 'sets', 'days', 'workouts'],
      required: function() { return this.type === 'target'; }
    },
    currentValue: {
      type: Number,
      default: 0
    }
  },
  habit: {
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      required: function() { return this.type === 'habit'; }
    },
    targetDays: {
      type: Number,
      min: [1, 'Target days must be at least 1'],
      required: function() { return this.type === 'habit'; }
    },
    completedDays: {
      type: Number,
      default: 0
    }
  },
  deadline: {
    type: Date,
    required: [true, 'Please provide a deadline for your goal']
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'paused', 'abandoned'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  progress: {
    percentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },
    milestones: [{
      title: String,
      description: String,
      targetValue: Number,
      achievedValue: Number,
      achieved: {
        type: Boolean,
        default: false
      },
      achievedAt: Date
    }],
    notes: [{
      content: String,
      date: {
        type: Date,
        default: Date.now
      }
    }]
  },
  reminders: {
    enabled: {
      type: Boolean,
      default: false
    },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: 'weekly'
    },
    nextReminder: Date
  },
  tags: [{
    type: String,
    trim: true
  }],
  isPublic: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for better query performance
fitnessGoalSchema.index({ user: 1, status: 1 });
fitnessGoalSchema.index({ deadline: 1 });
fitnessGoalSchema.index({ category: 1 });

// Calculate progress percentage
fitnessGoalSchema.methods.calculateProgress = function() {
  if (this.type === 'target') {
    if (this.target.value === 0) return 0;
    const progress = (this.target.currentValue / this.target.value) * 100;
    return Math.min(Math.max(progress, 0), 100);
  } else if (this.type === 'habit') {
    if (this.habit.targetDays === 0) return 0;
    const progress = (this.habit.completedDays / this.habit.targetDays) * 100;
    return Math.min(Math.max(progress, 0), 100);
  }
  return 0;
};

// Update progress
fitnessGoalSchema.methods.updateProgress = function() {
  this.progress.percentage = this.calculateProgress();
  
  // Check if goal is completed
  if (this.progress.percentage >= 100 && this.status === 'active') {
    this.status = 'completed';
  }
  
  // Update milestones
  this.progress.milestones.forEach(milestone => {
    if (!milestone.achieved && this.target.currentValue >= milestone.targetValue) {
      milestone.achieved = true;
      milestone.achievedValue = this.target.currentValue;
      milestone.achievedAt = new Date();
    }
  });
};

// Check if goal is overdue
fitnessGoalSchema.methods.isOverdue = function() {
  return new Date() > this.deadline && this.status === 'active';
};

// Get days remaining
fitnessGoalSchema.methods.getDaysRemaining = function() {
  const now = new Date();
  const deadline = new Date(this.deadline);
  const diffTime = deadline - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
};

// Pre-save middleware to update progress
fitnessGoalSchema.pre('save', function(next) {
  this.updateProgress();
  next();
});

module.exports = mongoose.model('FitnessGoal', fitnessGoalSchema); 