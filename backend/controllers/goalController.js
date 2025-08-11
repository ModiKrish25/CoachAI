const FitnessGoal = require('../models/FitnessGoal');
const { validationResult } = require('express-validator');

// @desc    Create a new goal
// @route   POST /api/goals
// @access  Private
const createGoal = async (req, res) => {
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
      category,
      type,
      target,
      habit,
      deadline,
      priority,
      tags,
      isPublic
    } = req.body;

    const goal = await FitnessGoal.create({
      user: req.user.id,
      title,
      description,
      category,
      type,
      target,
      habit,
      deadline,
      priority,
      tags,
      isPublic
    });

    res.status(201).json({
      success: true,
      message: 'Goal created successfully',
      data: { goal }
    });
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating goal'
    });
  }
};

// @desc    Get all goals for user
// @route   GET /api/goals
// @access  Private
const getGoals = async (req, res) => {
  try {
    const { status, category, priority, page = 1, limit = 10 } = req.query;

    // Build query
    const query = { user: req.user.id };
    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;

    // Pagination
    const skip = (page - 1) * limit;

    const goals = await FitnessGoal.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FitnessGoal.countDocuments(query);

    res.json({
      success: true,
      data: {
        goals,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting goals'
    });
  }
};

// @desc    Get single goal
// @route   GET /api/goals/:id
// @access  Private
const getGoal = async (req, res) => {
  try {
    const goal = await FitnessGoal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    res.json({
      success: true,
      data: { goal }
    });
  } catch (error) {
    console.error('Get goal error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting goal'
    });
  }
};

// @desc    Update goal
// @route   PUT /api/goals/:id
// @access  Private
const updateGoal = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: errors.array()
      });
    }

    let goal = await FitnessGoal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    // Update fields
    const updateFields = [
      'title', 'description', 'category', 'type', 'target', 'habit',
      'deadline', 'priority', 'status', 'tags', 'isPublic'
    ];

    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        goal[field] = req.body[field];
      }
    });

    await goal.save();

    res.json({
      success: true,
      message: 'Goal updated successfully',
      data: { goal }
    });
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating goal'
    });
  }
};

// @desc    Delete goal
// @route   DELETE /api/goals/:id
// @access  Private
const deleteGoal = async (req, res) => {
  try {
    const goal = await FitnessGoal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    await goal.remove();

    res.json({
      success: true,
      message: 'Goal deleted successfully'
    });
  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting goal'
    });
  }
};

// @desc    Update goal progress
// @route   PUT /api/goals/:id/progress
// @access  Private
const updateProgress = async (req, res) => {
  try {
    const { currentValue, completedDays, note } = req.body;

    const goal = await FitnessGoal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    // Update progress based on goal type
    if (goal.type === 'target' && currentValue !== undefined) {
      goal.target.currentValue = currentValue;
    } else if (goal.type === 'habit' && completedDays !== undefined) {
      goal.habit.completedDays = completedDays;
    }

    // Add note if provided
    if (note) {
      goal.progress.notes.push({
        content: note,
        date: new Date()
      });
    }

    await goal.save();

    res.json({
      success: true,
      message: 'Progress updated successfully',
      data: { goal }
    });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating progress'
    });
  }
};

// @desc    Add milestone to goal
// @route   POST /api/goals/:id/milestones
// @access  Private
const addMilestone = async (req, res) => {
  try {
    const { title, description, targetValue } = req.body;

    const goal = await FitnessGoal.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    goal.progress.milestones.push({
      title,
      description,
      targetValue
    });

    await goal.save();

    res.json({
      success: true,
      message: 'Milestone added successfully',
      data: { goal }
    });
  } catch (error) {
    console.error('Add milestone error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding milestone'
    });
  }
};

// @desc    Get goal analytics
// @route   GET /api/goals/analytics
// @access  Private
const getGoalAnalytics = async (req, res) => {
  try {
    const { period = '30' } = req.query; // days
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - parseInt(period));

    // Get goals created in the period
    const goalsCreated = await FitnessGoal.countDocuments({
      user: req.user.id,
      createdAt: { $gte: daysAgo }
    });

    // Get goals completed in the period
    const goalsCompleted = await FitnessGoal.countDocuments({
      user: req.user.id,
      status: 'completed',
      updatedAt: { $gte: daysAgo }
    });

    // Get goals by status
    const goalsByStatus = await FitnessGoal.aggregate([
      { $match: { user: req.user.id } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    // Get goals by category
    const goalsByCategory = await FitnessGoal.aggregate([
      { $match: { user: req.user.id } },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    // Get average progress
    const avgProgress = await FitnessGoal.aggregate([
      { $match: { user: req.user.id } },
      { $group: { _id: null, avgProgress: { $avg: '$progress.percentage' } } }
    ]);

    // Get overdue goals
    const overdueGoals = await FitnessGoal.countDocuments({
      user: req.user.id,
      status: 'active',
      deadline: { $lt: new Date() }
    });

    const analytics = {
      period: parseInt(period),
      goalsCreated,
      goalsCompleted,
      completionRate: goalsCreated > 0 ? (goalsCompleted / goalsCreated) * 100 : 0,
      goalsByStatus: goalsByStatus.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      goalsByCategory: goalsByCategory.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {}),
      averageProgress: avgProgress[0].avgProgress || 0,
      overdueGoals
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

// @desc    Get public goals
// @route   GET /api/goals/public
// @access  Public
const getPublicGoals = async (req, res) => {
  try {
    const { category, page = 1, limit = 10 } = req.query;

    const query = { isPublic: true };
    if (category) query.category = category;

    const skip = (page - 1) * limit;

    const goals = await FitnessGoal.find(query)
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await FitnessGoal.countDocuments(query);

    res.json({
      success: true,
      data: {
        goals,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total,
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Get public goals error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting public goals'
    });
  }
};

module.exports = {
  createGoal,
  getGoals,
  getGoal,
  updateGoal,
  deleteGoal,
  updateProgress,
  addMilestone,
  getGoalAnalytics,
  getPublicGoals
}; 