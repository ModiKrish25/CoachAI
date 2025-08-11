const Workout = require('../models/Workout');
const User = require('../models/User');
const { validationResult } = require('express-validator');

// @desc    Create a new workout
// @route   POST /api/workouts
// @access  Private
const createWorkout = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors.array()
      });
    }

    const {
      title,
      description,
      type,
      difficulty,
      estimatedDuration,
      scheduledDate,
      exercises,
      warmup,
      cooldown,
      tags,
      isPublic,
      template
    } = req.body;

    const workout = await Workout.create({
      user: req.user.id,
      title,
      description,
      type,
      difficulty,
      estimatedDuration,
      scheduledDate,
      exercises,
      warmup,
      cooldown,
      tags,
      isPublic,
      template
    });

    res.status(201).json({
      success: true,
      message: 'Workout created successfully',
      data: { workout }
    });
  } catch (error) {
    console.error('Create workout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating workout'
    });
  }
};

// @desc    Get all workouts for user
// @route   GET /api/workouts
// @access  Private
const getWorkouts = async (req, res) => {
  try {
    const { status, type, page = 1, limit = 10 } = req.query;

    // Build query
    const query = { user: req.user.id };
    if (status) query.status = status;
    if (type) query.type = type;

    // Pagination
    const skip = (page - 1) * limit;

    const workouts = await Workout.find(query)
      .sort({ scheduledDate: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Workout.countDocuments(query);

    res.json({
      success: true,
      data: {
        workouts,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get workouts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting workouts'
    });
  }
};

// @desc    Get single workout
// @route   GET /api/workouts/:id
// @access  Private
const getWorkout = async (req, res) => {
  try {
    const workout = await Workout.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Workout not found'
      });
    }

    res.json({
      success: true,
      data: { workout }
    });
  } catch (error) {
    console.error('Get workout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting workout'
    });
  }
};

// @desc    Update workout
// @route   PUT /api/workouts/:id
// @access  Private
const updateWorkout = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors.array()
      });
    }

    let workout = await Workout.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Workout not found'
      });
    }

    // Update fields
    const updateFields = [
      'title', 'description', 'type', 'difficulty', 'estimatedDuration',
      'scheduledDate', 'exercises', 'warmup', 'cooldown', 'tags',
      'isPublic', 'template'
    ];

    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        workout[field] = req.body[field];
      }
    });

    await workout.save();

    res.json({
      success: true,
      message: 'Workout updated successfully',
      data: { workout }
    });
  } catch (error) {
    console.error('Update workout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating workout'
    });
  }
};

// @desc    Delete workout
// @route   DELETE /api/workouts/:id
// @access  Private
const deleteWorkout = async (req, res) => {
  try {
    const workout = await Workout.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Workout not found'
      });
    }

    await workout.remove();

    res.json({
      success: true,
      message: 'Workout deleted successfully'
    });
  } catch (error) {
    console.error('Delete workout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting workout'
    });
  }
};

// @desc    Start workout
// @route   PUT /api/workouts/:id/start
// @access  Private
const startWorkout = async (req, res) => {
  try {
    const workout = await Workout.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Workout not found'
      });
    }

    if (workout.status !== 'planned') {
      return res.status(400).json({
        success: false,
        message: 'Workout cannot be started'
      });
    }

    workout.status = 'in-progress';
    await workout.save();

    res.json({
      success: true,
      message: 'Workout started successfully',
      data: { workout }
    });
  } catch (error) {
    console.error('Start workout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error starting workout'
    });
  }
};

// @desc    Complete workout
// @route   PUT /api/workouts/:id/complete
// @access  Private
const completeWorkout = async (req, res) => {
  try {
    const { actualDuration, performance, notes } = req.body;

    const workout = await Workout.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Workout not found'
      });
    }

    if (workout.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Workout already completed'
      });
    }

    // Update workout
    workout.status = 'completed';
    workout.actualDuration = actualDuration;
    if (performance) {
      workout.performance = { ...workout.performance, ...performance };
    }
    if (notes) {
      workout.notes = notes;
    }

    await workout.save();

    // Update user stats
    const user = await User.findById(req.user.id);
    user.updateWorkoutStats(actualDuration);
    await user.save();

    res.json({
      success: true,
      message: 'Workout completed successfully',
      data: { workout }
    });
  } catch (error) {
    console.error('Complete workout error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error completing workout'
    });
  }
};

// @desc    Update exercise in workout
// @route   PUT /api/workouts/:id/exercises/:exerciseId
// @access  Private
const updateExercise = async (req, res) => {
  try {
    const { reps, weight, duration, distance, restTime, notes, completed } = req.body;

    const workout = await Workout.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!workout) {
      return res.status(404).json({
        success: false,
        message: 'Workout not found'
      });
    }

    const exercise = workout.exercises.id(req.params.exerciseId);
    if (!exercise) {
      return res.status(404).json({
        success: false,
        message: 'Exercise not found'
      });
    }

    // Update exercise fields
    if (reps !== undefined) exercise.reps = reps;
    if (weight !== undefined) exercise.weight = weight;
    if (duration !== undefined) exercise.duration = duration;
    if (distance !== undefined) exercise.distance = distance;
    if (restTime !== undefined) exercise.restTime = restTime;
    if (notes !== undefined) exercise.notes = notes;
    if (completed !== undefined) exercise.completed = completed;

    await workout.save();

    res.json({
      success: true,
      message: 'Exercise updated successfully',
      data: { exercise }
    });
  } catch (error) {
    console.error('Update exercise error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating exercise'
    });
  }
};

// @desc    Get workout analytics
// @route   GET /api/workouts/analytics
// @access  Private
const getWorkoutAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(period));

    // Get workout statistics
    const stats = await Workout.getUserStats(req.user.id);

    // Get workouts by type
    const workoutsByType = await Workout.aggregate([
      { $match: { user: req.user.id, status: 'completed' } },
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);

    // Get workouts by difficulty
    const workoutsByDifficulty = await Workout.aggregate([
      { $match: { user: req.user.id, status: 'completed' } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } }
    ]);

    // Get recent workouts
    const recentWorkouts = await Workout.find({
      user: req.user.id,
      status: 'completed',
      completedDate: { $gte: daysAgo }
    })
    .sort({ completedDate: -1 })
    .limit(10);

    // Get workout frequency
    const workoutFrequency = await Workout.aggregate([
      { $match: { user: req.user.id, status: 'completed' } },
      {
        $group: {
          _id: {
            year: { $year: '$completedDate' },
            month: { $month: '$completedDate' },
            day: { $dayOfMonth: '$completedDate' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': -1, '_id.month': -1, '_id.day': -1 } },
      { $limit: 30 }
    ]);

    const analytics = {
      period: parseInt(period),
      stats,
      workoutsByType: workoutsByType.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      workoutsByDifficulty: workoutsByDifficulty.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      recentWorkouts,
      workoutFrequency
    };

    res.json({
      success: true,
      data: { analytics }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting analytics'
    });
  }
};

// @desc    Get workout templates
// @route   GET /api/workouts/templates
// @access  Private
const getWorkoutTemplates = async (req, res) => {
  try {
    const { type, difficulty } = req.query;

    const query = { template: true };
    if (type) query.type = type;
    if (difficulty) query.difficulty = difficulty;

    const templates = await Workout.find(query)
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: { templates }
    });
  } catch (error) {
    console.error('Get templates error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting templates'
    });
  }
};

// @desc    Get public workouts
// @route   GET /api/workouts/public
// @access  Public
const getPublicWorkouts = async (req, res) => {
  try {
    const { type, difficulty, page = 1, limit = 10 } = req.query;

    const query = { isPublic: true };
    if (type) query.type = type;
    if (difficulty) query.difficulty = difficulty;

    const skip = (page - 1) * limit;

    const workouts = await Workout.find(query)
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Workout.countDocuments(query);

    res.json({
      success: true,
      data: {
        workouts,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get public workouts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting public workouts'
    });
  }
};

module.exports = {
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
}; 