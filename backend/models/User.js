const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a name'],
    trim: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide an email'],
    unique: true,
    lowercase: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email'
    ]
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  profile: {
    age: {
      type: Number,
      min: [13, 'Age must be at least 13'],
      max: [120, 'Age cannot exceed 120']
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other', 'prefer-not-to-say'],
      default: 'prefer-not-to-say'
    },
    height: {
      type: Number, // in cm
      min: [100, 'Height must be at least 100cm'],
      max: [250, 'Height cannot exceed 250cm']
    },
    weight: {
      type: Number, // in kg
      min: [30, 'Weight must be at least 30kg'],
      max: [300, 'Weight cannot exceed 300kg']
    },
    fitnessLevel: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner'
    },
    goals: [{
      type: String,
      enum: ['weight-loss', 'muscle-gain', 'endurance', 'strength', 'flexibility', 'general-fitness']
    }],
    activityLevel: {
      type: String,
      enum: ['sedentary', 'lightly-active', 'moderately-active', 'very-active', 'extremely-active'],
      default: 'sedentary'
    }
  },
  preferences: {
    workoutDuration: {
      type: Number, // in minutes
      default: 30,
      min: [10, 'Workout duration must be at least 10 minutes'],
      max: [180, 'Workout duration cannot exceed 180 minutes']
    },
    workoutDays: {
      type: Number,
      default: 3,
      min: [1, 'Must workout at least 1 day per week'],
      max: [7, 'Cannot workout more than 7 days per week']
    },
    preferredWorkoutTypes: [{
      type: String,
      enum: ['cardio', 'strength', 'yoga', 'pilates', 'hiit', 'flexibility', 'sports']
    }]
  },
  stats: {
    totalWorkouts: {
      type: Number,
      default: 0
    },
    totalWorkoutTime: {
      type: Number, // in minutes
      default: 0
    },
    currentStreak: {
      type: Number,
      default: 0
    },
    longestStreak: {
      type: Number,
      default: 0
    },
    lastWorkoutDate: {
      type: Date
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  resetPasswordToken: String,
  resetPasswordExpire: Date
}, {
  timestamps: true
});

// Index for better query performance
userSchema.index({ email: 1 });
userSchema.index({ 'profile.fitnessLevel': 1 });

// Encrypt password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

// Sign JWT and return
userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign(
    { id: this._id },
    process.env.JWT_SECRET || 'your_jwt_secret_key_here',
    { expiresIn: process.env.JWT_EXPIRE || '30d' }
  );
};

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Calculate BMI
userSchema.methods.calculateBMI = function() {
  if (!this.profile.height || !this.profile.weight) {
    return null;
  }
  const heightInMeters = this.profile.height / 100;
  return (this.profile.weight / (heightInMeters * heightInMeters)).toFixed(1);
};

// Get BMI category
userSchema.methods.getBMICategory = function() {
  const bmi = this.calculateBMI();
  if (!bmi) return null;
  
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'normal';
  if (bmi < 30) return 'overweight';
  return 'obese';
};

// Update workout stats
userSchema.methods.updateWorkoutStats = function(workoutDuration) {
  this.stats.totalWorkouts += 1;
  this.stats.totalWorkoutTime += workoutDuration;
  this.stats.lastWorkoutDate = new Date();
  
  // Update streak logic
  const today = new Date();
  const lastWorkout = this.stats.lastWorkoutDate;
  
  if (!lastWorkout || this.isConsecutiveDay(today, lastWorkout)) {
    this.stats.currentStreak += 1;
    if (this.stats.currentStreak > this.stats.longestStreak) {
      this.stats.longestStreak = this.stats.currentStreak;
    }
  } else {
    this.stats.currentStreak = 1;
  }
};

// Helper method to check if two dates are consecutive days
userSchema.methods.isConsecutiveDay = function(date1, date2) {
  const oneDay = 24 * 60 * 60 * 1000; // hours*minutes*seconds*milliseconds
  const diffTime = Math.abs(date1 - date2);
  const diffDays = Math.ceil(diffTime / oneDay);
  return diffDays <= 1;
};

module.exports = mongoose.model('User', userSchema); 