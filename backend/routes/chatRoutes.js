const express = require('express');
const { body } = require('express-validator');
const {
  sendMessage,
  getWorkoutRecommendation,
  getNutritionAdvice,
  getProgressInsights
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Validation middleware
const sendMessageValidation = [
  body('message')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Message must be between 1 and 500 characters')
];

const workoutRecommendationValidation = [
  body('type')
    .optional()
    .isIn(['strength', 'cardio', 'yoga', 'hiit', 'flexibility'])
    .withMessage('Invalid workout type'),
  body('duration')
    .optional()
    .isInt({ min: 10, max: 180 })
    .withMessage('Duration must be between 10 and 180 minutes'),
  body('difficulty')
    .optional()
    .isIn(['beginner', 'intermediate', 'advanced'])
    .withMessage('Difficulty must be beginner, intermediate, or advanced'),
  body('goals')
    .optional()
    .isArray()
    .withMessage('Goals must be an array')
];

const nutritionAdviceValidation = [
  body('goal')
    .optional()
    .isIn(['weight-loss', 'muscle-gain', 'maintenance'])
    .withMessage('Goal must be weight-loss, muscle-gain, or maintenance'),
  body('currentWeight')
    .optional()
    .isFloat({ min: 30, max: 300 })
    .withMessage('Current weight must be between 30 and 300 kg'),
  body('targetWeight')
    .optional()
    .isFloat({ min: 30, max: 300 })
    .withMessage('Target weight must be between 30 and 300 kg'),
  body('activityLevel')
    .optional()
    .isIn(['sedentary', 'lightly-active', 'moderately-active', 'very-active', 'extremely-active'])
    .withMessage('Invalid activity level')
];

// Protected routes
// @route   POST /api/chat/message
// @desc    Send message to AI coach
// @access  Private
router.post('/message', protect, sendMessageValidation, sendMessage);

// @route   POST /api/chat/recommend-workout
// @desc    Get workout recommendation
// @access  Private
router.post('/recommend-workout', protect, workoutRecommendationValidation, getWorkoutRecommendation);

// @route   POST /api/chat/nutrition-advice
// @desc    Get nutrition advice
// @access  Private
router.post('/nutrition-advice', protect, nutritionAdviceValidation, getNutritionAdvice);

// @route   GET /api/chat/progress-insights
// @desc    Get progress insights
// @access  Private
router.get('/progress-insights', protect, getProgressInsights);

module.exports = router; 