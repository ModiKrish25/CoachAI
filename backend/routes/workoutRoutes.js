const express = require('express');
const { body } = require('express-validator');
const {
  createWorkout,
  getWorkouts,
  getWorkout,
  updateWorkout,
  deleteWorkout,
  startWorkout,
  completeWorkout,
  updateExercise,
  getWorkoutAnalytics,
  getWorkoutTemplates,
  getPublicWorkouts
} = require('../controllers/workoutController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation middleware
const createWorkoutValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('type')
    .isIn(['strength', 'cardio', 'flexibility', 'hiit', 'circuit', 'yoga', 'pilates', 'sports'])
    .withMessage('Invalid workout type'),
  body('difficulty')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Difficulty must be beginner, intermediate, or advanced'),
  body('estimatedDuration')
    .isInt({ min: 5, max: 300 })
    .withMessage('Estimated duration must be between 5 and 300 minutes'),
  body('scheduledDate')
    .isISO8601()
    .withMessage('Scheduled date must be a valid date'),
  body('exercises')
    .optional()
    .isArray()
    .withMessage('Exercises must be an array'),
  body('exercises.*.name')
    .if(body('exercises').exists())
    .trim()
    .isLength({ min: 1 })
    .withMessage('Exercise name is required'),
  body('exercises.*.sets')
    .if(body('exercises').exists())
    .optional()
    .isInt({ min: 1 })
    .withMessage('Sets must be a positive integer'),
  body('exercises.*.reps')
    .if(body('exercises').exists())
    .optional()
    .isInt({ min: 1 })
    .withMessage('Reps must be a positive integer'),
  body('exercises.*.weight')
    .if(body('exercises').exists())
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Weight must be a positive number'),
  body('exercises.*.duration')
    .if(body('exercises').exists())
    .optional()
    .isInt({ min: 1 })
    .withMessage('Duration must be a positive integer'),
  body('exercises.*.distance')
    .if(body('exercises').exists())
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Distance must be a positive number'),
  body('exercises.*.restTime')
    .if(body('exercises').exists())
    .optional()
    .isInt({ min: 0 })
    .withMessage('Rest time must be a non-negative integer'),
  body('warmup.duration')
    .optional()
    .isInt({ min: 0, max: 30 })
    .withMessage('Warmup duration must be between 0 and 30 minutes'),
  body('cooldown.duration')
    .optional()
    .isInt({ min: 0, max: 30 })
    .withMessage('Cooldown duration must be between 0 and 30 minutes'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean'),
  body('template')
    .optional()
    .isBoolean()
    .withMessage('template must be a boolean')
];

const updateWorkoutValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('type')
    .optional()
    .isIn(['strength', 'cardio', 'flexibility', 'hiit', 'circuit', 'yoga', 'pilates', 'sports'])
    .withMessage('Invalid workout type'),
  body('difficulty')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Difficulty must be beginner, intermediate, or advanced'),
  body('estimatedDuration')
    .optional()
    .isInt({ min: 5, max: 300 })
    .withMessage('Estimated duration must be between 5 and 300 minutes'),
  body('scheduledDate')
    .optional()
    .isISO8601()
    .withMessage('Scheduled date must be a valid date'),
  body('exercises')
    .optional()
    .isArray()
    .withMessage('Exercises must be an array'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean'),
  body('template')
    .optional()
    .isBoolean()
    .withMessage('template must be a boolean')
];

const completeWorkoutValidation = [
  body('actualDuration')
    .isInt({ min: 1, max: 300 })
    .withMessage('Actual duration must be between 1 and 300 minutes'),
  body('performance.averageHeartRate')
    .optional()
    .isInt({ min: 40, max: 220 })
    .withMessage('Average heart rate must be between 40 and 220'),
  body('performance.maxHeartRate')
    .optional()
    .isInt({ min: 40, max: 220 })
    .withMessage('Max heart rate must be between 40 and 220'),
  body('performance.caloriesBurned')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Calories burned must be a non-negative integer'),
  body('performance.rating')
    .optional()
    .isInt({ min: 1, max: 10 })
    .withMessage('Rating must be between 1 and 10'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters')
];

const updateExerciseValidation = [
  body('reps')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Reps must be a non-negative integer'),
  body('weight')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Weight must be a positive number'),
  body('duration')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Duration must be a non-negative integer'),
  body('distance')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Distance must be a positive number'),
  body('restTime')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Rest time must be a non-negative integer'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Notes cannot exceed 200 characters'),
  body('completed')
    .optional()
    .isBoolean()
    .withMessage('Completed must be a boolean')
];

// Protected routes
// @route   POST /api/workouts
// @desc    Create a new workout
// @access  Private
router.post('/', protect, createWorkoutValidation, createWorkout);

// @route   GET /api/workouts
// @desc    Get all workouts for user
// @access  Private
router.get('/', protect, getWorkouts);

// @route   GET /api/workouts/:id
// @desc    Get single workout
// @access  Private
router.get('/:id', protect, getWorkout);

// @route   PUT /api/workouts/:id
// @desc    Update workout
// @access  Private
router.put('/:id', protect, updateWorkoutValidation, updateWorkout);

// @route   DELETE /api/workouts/:id
// @desc    Delete workout
// @access  Private
router.delete('/:id', protect, deleteWorkout);

// @route   PUT /api/workouts/:id/start
// @desc    Start workout
// @access  Private
router.put('/:id/start', protect, startWorkout);

// @route   PUT /api/workouts/:id/complete
// @desc    Complete workout
// @access  Private
router.put('/:id/complete', protect, completeWorkoutValidation, completeWorkout);

// @route   PUT /api/workouts/:id/exercises/:exerciseId
// @desc    Update exercise in workout
// @access  Private
router.put('/:id/exercises/:exerciseId', protect, updateExerciseValidation, updateExercise);

// @route   GET /api/workouts/analytics
// @desc    Get workout analytics
// @access  Private
router.get('/analytics', protect, getWorkoutAnalytics);

// @route   GET /api/workouts/templates
// @desc    Get workout templates
// @access  Private
router.get('/templates', protect, getWorkoutTemplates);

// Public routes
// @route   GET /api/workouts/public
// @desc    Get public workouts
// @access  Public
router.get('/public', optionalAuth, getPublicWorkouts);

module.exports = router; 