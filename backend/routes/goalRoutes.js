const express = require('express');
const { body } = require('express-validator');
const {
  createGoal,
  getGoals,
  getGoal,
  updateGoal,
  deleteGoal,
  updateProgress,
  addMilestone,
  getGoalAnalytics,
  getPublicGoals
} = require('../controllers/goalController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation middleware
const createGoalValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('category')
    .isIn([
      'weight-loss',
      'muscle-gain',
      'endurance',
      'strength',
      'flexibility',
      'general-fitness',
      'sports-specific',
      'nutrition',
      'mental-health'
    ])
    .withMessage('Invalid goal category'),
  body('type')
    .isIn(['target', 'habit', 'milestone'])
    .withMessage('Invalid goal type'),
  body('target.value')
    .if(body('type').equals('target'))
    .isFloat({ min: 0 })
    .withMessage('Target value must be a positive number'),
  body('target.unit')
    .if(body('type').equals('target'))
    .isIn(['kg', 'lbs', 'minutes', 'miles', 'km', 'reps', 'sets', 'days', 'workouts'])
    .withMessage('Invalid target unit'),
  body('habit.frequency')
    .if(body('type').equals('habit'))
    .isIn(['daily', 'weekly', 'monthly'])
    .withMessage('Invalid habit frequency'),
  body('habit.targetDays')
    .if(body('type').equals('habit'))
    .isInt({ min: 1 })
    .withMessage('Target days must be at least 1'),
  body('deadline')
    .isISO8601()
    .withMessage('Deadline must be a valid date'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean')
];

const updateGoalValidation = [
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
  body('category')
    .optional()
    .isIn([
      'weight-loss',
      'muscle-gain',
      'endurance',
      'strength',
      'flexibility',
      'general-fitness',
      'sports-specific',
      'nutrition',
      'mental-health'
    ])
    .withMessage('Invalid goal category'),
  body('type')
    .optional()
    .isIn(['target', 'habit', 'milestone'])
    .withMessage('Invalid goal type'),
  body('status')
    .optional()
    .isIn(['active', 'completed', 'paused', 'abandoned'])
    .withMessage('Invalid goal status'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),
  body('deadline')
    .optional()
    .isISO8601()
    .withMessage('Deadline must be a valid date'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean')
];

const updateProgressValidation = [
  body('currentValue')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Current value must be a positive number'),
  body('completedDays')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Completed days must be a non-negative integer'),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Note cannot exceed 200 characters')
];

const addMilestoneValidation = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Milestone title must be between 3 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Milestone description cannot exceed 200 characters'),
  body('targetValue')
    .isFloat({ min: 0 })
    .withMessage('Target value must be a positive number')
];

// Protected routes
// @route   POST /api/goals
// @desc    Create a new goal
// @access  Private
router.post('/', protect, createGoalValidation, createGoal);

// @route   GET /api/goals
// @desc    Get all goals for user
// @access  Private
router.get('/', protect, getGoals);

// @route   GET /api/goals/:id
// @desc    Get single goal
// @access  Private
router.get('/:id', protect, getGoal);

// @route   PUT /api/goals/:id
// @desc    Update goal
// @access  Private
router.put('/:id', protect, updateGoalValidation, updateGoal);

// @route   DELETE /api/goals/:id
// @desc    Delete goal
// @access  Private
router.delete('/:id', protect, deleteGoal);

// @route   PUT /api/goals/:id/progress
// @desc    Update goal progress
// @access  Private
router.put('/:id/progress', protect, updateProgressValidation, updateProgress);

// @route   POST /api/goals/:id/milestones
// @desc    Add milestone to goal
// @access  Private
router.post('/:id/milestones', protect, addMilestoneValidation, addMilestone);

// @route   GET /api/goals/analytics
// @desc    Get goal analytics
// @access  Private
router.get('/analytics', protect, getGoalAnalytics);

// Public routes
// @route   GET /api/goals/public
// @desc    Get public goals
// @access  Public
router.get('/public', optionalAuth, getPublicGoals);

module.exports = router; 