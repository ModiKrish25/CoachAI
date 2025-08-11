const User = require('../models/User');
const Workout = require('../models/Workout');
const FitnessGoal = require('../models/FitnessGoal');
const OpenAI = require('openai');

// Initialize OpenAI only if API key is available
let openai = null;
if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

// OpenAI-powered AI response generator
const generateAIResponse = async (message, user) => {
  try {
    // Check if OpenAI is initialized and API key is configured
    if (!openai || !process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
      // Fallback to simple responses if no API key
      return generateFallbackResponse(message, user);
    }

    const systemPrompt = `You are an AI fitness coach named CoachAI. You help users with their fitness journey by providing personalized advice on workouts, nutrition, goal setting, and motivation. 

User Profile:
- Name: ${user.name}
- Age: ${user.profile.age || 'Not specified'}
- Gender: ${user.profile.gender || 'Not specified'}
- Fitness Level: ${user.profile.fitnessLevel || 'Not specified'}
- Goals: ${user.profile.goals.join(', ') || 'Not specified'}
- Activity Level: ${user.profile.activityLevel || 'Not specified'}
- Current Streak: ${user.stats.currentStreak || 0} days
- Total Workouts: ${user.stats.totalWorkouts || 0}

Be encouraging, professional, and provide actionable advice. Keep responses concise but helpful.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message }
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    const aiResponse = completion.choices[0].message.content;

    return {
      type: 'ai',
      message: aiResponse,
      suggestions: [
        'Create a workout plan',
        'Get nutrition advice',
        'Track my progress',
        'Set fitness goals'
      ]
    };
  } catch (error) {
    console.error('OpenAI API error:', error);
    // Fallback to simple responses if OpenAI fails
    return generateFallbackResponse(message, user);
  }
};

// Fallback response generator (original simple logic)
const generateFallbackResponse = (message, user) => {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
    return {
      type: 'greeting',
      message: `Hello ${user.name}! I'm your AI fitness coach. How can I help you today?`,
      suggestions: [
        'Create a workout plan',
        'Track my progress',
        'Get nutrition advice',
        'Set fitness goals'
      ]
    };
  }
  
  if (lowerMessage.includes('workout') || lowerMessage.includes('exercise')) {
    return {
      type: 'workout',
      message: 'I can help you create a personalized workout plan! What type of workout are you interested in?',
      suggestions: [
        'Strength training',
        'Cardio workout',
        'Yoga session',
        'HIIT training'
      ]
    };
  }
  
  if (lowerMessage.includes('goal') || lowerMessage.includes('target')) {
    return {
      type: 'goal',
      message: 'Setting goals is crucial for fitness success! What would you like to achieve?',
      suggestions: [
        'Lose weight',
        'Build muscle',
        'Improve endurance',
        'Increase flexibility'
      ]
    };
  }
  
  if (lowerMessage.includes('nutrition') || lowerMessage.includes('diet')) {
    return {
      type: 'nutrition',
      message: 'Nutrition plays a key role in your fitness journey. What would you like to know?',
      suggestions: [
        'Meal planning',
        'Protein requirements',
        'Pre-workout nutrition',
        'Post-workout recovery'
      ]
    };
  }
  
  if (lowerMessage.includes('progress') || lowerMessage.includes('track')) {
    return {
      type: 'progress',
      message: 'Let me check your recent progress and provide insights.',
      data: {
        totalWorkouts: user.stats.totalWorkouts,
        currentStreak: user.stats.currentStreak,
        totalTime: user.stats.totalWorkoutTime
      }
    };
  }
  
  return {
    type: 'general',
    message: 'I\'m here to support your fitness journey! You can ask me about workouts, goals, nutrition, or progress tracking.',
    suggestions: [
      'Create a workout',
      'Set a fitness goal',
      'Get nutrition tips',
      'Check my progress'
    ]
  };
};

// @desc    Send message to AI coach
// @route   POST /api/chat/message
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      });
    }

    // Get user with stats
    const user = await User.findById(req.user.id);
    
    // Generate AI response
    const aiResponse = await generateAIResponse(message, user);

    // Create response object
    const response = {
      id: Date.now().toString(),
      type: 'ai',
      message: aiResponse.message,
      timestamp: new Date(),
      suggestions: aiResponse.suggestions || [],
      data: aiResponse.data || null
    };

    res.json({
      success: true,
      data: { response }
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error sending message'
    });
  }
};

// @desc    Get workout recommendation
// @route   POST /api/chat/recommend-workout
// @access  Private
const getWorkoutRecommendation = async (req, res) => {
  try {
    const { type, duration, difficulty, goals } = req.body;

    const user = await User.findById(req.user.id);

    // Generate workout recommendation based on user preferences and goals
    let recommendation = {
      title: '',
      description: '',
      type: type || 'strength',
      difficulty: difficulty || user.profile.fitnessLevel || 'beginner',
      estimatedDuration: duration || user.preferences.workoutDuration || 30,
      exercises: [],
      warmup: {
        duration: 5,
        exercises: ['Light stretching', 'Joint mobility', 'Light cardio']
      },
      cooldown: {
        duration: 5,
        exercises: ['Static stretching', 'Deep breathing', 'Foam rolling']
      }
    };

    // Generate exercises based on type and goals
    if (type === 'strength' || !type) {
      recommendation.title = 'Full Body Strength Workout';
      recommendation.description = 'A comprehensive strength training session targeting all major muscle groups.';
      recommendation.exercises = [
        { name: 'Push-ups', sets: 3, reps: 10, rest: 60 },
        { name: 'Squats', sets: 3, reps: 15, rest: 60 },
        { name: 'Dumbbell Rows', sets: 3, reps: 12, rest: 60 },
        { name: 'Lunges', sets: 3, reps: 10, rest: 60 },
        { name: 'Plank', sets: 3, duration: 30, rest: 60 }
      ];
    } else if (type === 'cardio') {
      recommendation.title = 'Cardio Blast Workout';
      recommendation.description = 'High-intensity cardio session to boost endurance and burn calories.';
      recommendation.exercises = [
        { name: 'Jumping Jacks', sets: 3, duration: 45, rest: 30 },
        { name: 'Burpees', sets: 3, reps: 10, rest: 60 },
        { name: 'Mountain Climbers', sets: 3, duration: 30, rest: 30 },
        { name: 'High Knees', sets: 3, duration: 45, rest: 30 },
        { name: 'Jump Rope', sets: 3, duration: 60, rest: 30 }
      ];
    } else if (type === 'yoga') {
      recommendation.title = 'Yoga Flow Session';
      recommendation.description = 'Gentle yoga flow to improve flexibility and mindfulness.';
      recommendation.exercises = [
        { name: 'Sun Salutation A', sets: 3, duration: 120, rest: 30 },
        { name: 'Warrior Pose Series', sets: 2, duration: 60, rest: 30 },
        { name: 'Tree Pose', sets: 2, duration: 45, rest: 30 },
        { name: 'Downward Dog', sets: 3, duration: 30, rest: 30 },
        { name: 'Child\'s Pose', sets: 2, duration: 60, rest: 30 }
      ];
    }

    res.json({
      success: true,
      data: { recommendation }
    });
  } catch (error) {
    console.error('Get workout recommendation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting workout recommendation'
    });
  }
};

// @desc    Get nutrition advice
// @route   POST /api/chat/nutrition-advice
// @access  Private
const getNutritionAdvice = async (req, res) => {
  try {
    const { goal, currentWeight, targetWeight, activityLevel } = req.body;

    const user = await User.findById(req.user.id);

    let advice = {
      dailyCalories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      recommendations: [],
      mealPlan: []
    };

    // Calculate BMR using Mifflin-St Jeor Equation
    const weight = currentWeight || user.profile.weight || 70;
    const height = user.profile.height || 170;
    const age = user.profile.age || 30;
    const gender = user.profile.gender || 'male';

    let bmr;
    if (gender === 'male') {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    // Activity multiplier
    const activityMultipliers = {
      'sedentary': 1.2,
      'lightly-active': 1.375,
      'moderately-active': 1.55,
      'very-active': 1.725,
      'extremely-active': 1.9
    };

    const activity = activityLevel || user.profile.activityLevel || 'moderately-active';
    const tdee = bmr * activityMultipliers[activity];

    // Adjust calories based on goal
    if (goal === 'weight-loss') {
      advice.dailyCalories = Math.round(tdee - 500);
      advice.recommendations.push('Create a moderate calorie deficit for sustainable weight loss');
    } else if (goal === 'muscle-gain') {
      advice.dailyCalories = Math.round(tdee + 300);
      advice.recommendations.push('Increase protein intake to support muscle growth');
    } else {
      advice.dailyCalories = Math.round(tdee);
      advice.recommendations.push('Maintain current weight with balanced nutrition');
    }

    // Calculate macronutrients
    advice.protein = Math.round(weight * 2.2); // 1g per lb of body weight
    advice.carbs = Math.round((advice.dailyCalories * 0.45) / 4); // 45% of calories
    advice.fats = Math.round((advice.dailyCalories * 0.25) / 9); // 25% of calories

    // Add general recommendations
    advice.recommendations.push('Stay hydrated - aim for 8-10 glasses of water daily');
    advice.recommendations.push('Eat whole foods and limit processed foods');
    advice.recommendations.push('Include protein with every meal');
    advice.recommendations.push('Eat plenty of fruits and vegetables');

    // Sample meal plan
    advice.mealPlan = [
      {
        meal: 'Breakfast',
        foods: ['Oatmeal with berries', 'Greek yogurt', 'Nuts'],
        calories: Math.round(advice.dailyCalories * 0.25)
      },
      {
        meal: 'Lunch',
        foods: ['Grilled chicken breast', 'Brown rice', 'Mixed vegetables'],
        calories: Math.round(advice.dailyCalories * 0.3)
      },
      {
        meal: 'Dinner',
        foods: ['Salmon', 'Quinoa', 'Steamed broccoli'],
        calories: Math.round(advice.dailyCalories * 0.3)
      },
      {
        meal: 'Snacks',
        foods: ['Apple with peanut butter', 'Protein shake'],
        calories: Math.round(advice.dailyCalories * 0.15)
      }
    ];

    res.json({
      success: true,
      data: { advice }
    });
  } catch (error) {
    console.error('Get nutrition advice error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting nutrition advice'
    });
  }
};

// @desc    Get progress insights
// @route   GET /api/chat/progress-insights
// @access  Private
const getProgressInsights = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    // Get recent workouts
    const recentWorkouts = await Workout.find({
      user: req.user.id,
      status: 'completed'
    })
    .sort({ completedDate: -1 })
    .limit(5);

    // Get active goals
    const activeGoals = await FitnessGoal.find({
      user: req.user.id,
      status: 'active'
    });

    const insights = {
      currentStreak: user.stats.currentStreak,
      totalWorkouts: user.stats.totalWorkouts,
      totalTime: user.stats.totalWorkoutTime,
      recentWorkouts: recentWorkouts.length,
      activeGoals: activeGoals.length,
      recommendations: []
    };

    // Generate insights based on data
    if (user.stats.currentStreak === 0) {
      insights.recommendations.push('Start building a workout routine - consistency is key!');
    } else if (user.stats.currentStreak < 3) {
      insights.recommendations.push(`Great start! You're on a ${user.stats.currentStreak}-day streak. Keep it up!`);
    } else {
      insights.recommendations.push(`Excellent! You're on a ${user.stats.currentStreak}-day streak. You're building a great habit!`);
    }

    if (activeGoals.length === 0) {
      insights.recommendations.push('Consider setting some fitness goals to stay motivated');
    } else {
      insights.recommendations.push(`You have ${activeGoals.length} active goals. Keep working towards them!`);
    }

    if (user.stats.totalWorkoutTime < 300) { // Less than 5 hours total
      insights.recommendations.push('Try to increase your workout duration gradually');
    }

    res.json({
      success: true,
      data: { insights }
    });
  } catch (error) {
    console.error('Get progress insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error getting progress insights'
    });
  }
};

module.exports = {
  sendMessage,
  getWorkoutRecommendation,
  getNutritionAdvice,
  getProgressInsights
}; 