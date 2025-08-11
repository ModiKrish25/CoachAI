const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { errorHandler, notFound, apiLimiter } = require('./middleware/authMiddleware');

// Load environment variables
dotenv.config({ path: './.env' });

// Debug: Check if environment variables are loaded
console.log('Environment variables loaded:');
console.log('MONGODB_URI:', process.env.MONGODB_URI);
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('PORT:', process.env.PORT);

// Connect to database
connectDB();

const app = express();

// Security middleware
app.use(helmet());

// CORS middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Compression middleware
app.use(compression());

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Rate limiting
app.use('/api/', apiLimiter);

// Health check route
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'CoachAI API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// API routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/goals', require('./routes/goalRoutes'));
app.use('/api/workouts', require('./routes/workoutRoutes'));
app.use('/api/chat', require('./routes/chatRoutes'));

// API documentation route
app.get('/api', (req, res) => {
  res.json({
    success: true,
    message: 'CoachAI API',
    version: '1.0.0',
    endpoints: {
      auth: {
        'POST /api/auth/register': 'Register a new user',
        'POST /api/auth/login': 'Login user',
        'GET /api/auth/me': 'Get current user',
        'PUT /api/auth/profile': 'Update user profile',
        'PUT /api/auth/password': 'Change password',
        'POST /api/auth/logout': 'Logout user',
        'DELETE /api/auth/account': 'Delete account',
        'GET /api/auth/stats': 'Get user statistics'
      },
      goals: {
        'POST /api/goals': 'Create a new goal',
        'GET /api/goals': 'Get all goals for user',
        'GET /api/goals/:id': 'Get single goal',
        'PUT /api/goals/:id': 'Update goal',
        'DELETE /api/goals/:id': 'Delete goal',
        'PUT /api/goals/:id/progress': 'Update goal progress',
        'POST /api/goals/:id/milestones': 'Add milestone to goal',
        'GET /api/goals/analytics': 'Get goal analytics',
        'GET /api/goals/public': 'Get public goals'
      },
      workouts: {
        'POST /api/workouts': 'Create a new workout',
        'GET /api/workouts': 'Get all workouts for user',
        'GET /api/workouts/:id': 'Get single workout',
        'PUT /api/workouts/:id': 'Update workout',
        'DELETE /api/workouts/:id': 'Delete workout',
        'PUT /api/workouts/:id/start': 'Start workout',
        'PUT /api/workouts/:id/complete': 'Complete workout',
        'PUT /api/workouts/:id/exercises/:exerciseId': 'Update exercise in workout',
        'GET /api/workouts/analytics': 'Get workout analytics',
        'GET /api/workouts/templates': 'Get workout templates',
        'GET /api/workouts/public': 'Get public workouts'
      },
      chat: {
        'POST /api/chat/message': 'Send message to AI coach',
        'POST /api/chat/recommend-workout': 'Get workout recommendation',
        'POST /api/chat/nutrition-advice': 'Get nutrition advice',
        'GET /api/chat/progress-insights': 'Get progress insights'
      }
    }
  });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`🚀 CoachAI Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  console.log(`📚 API docs: http://localhost:${PORT}/api`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  server.close(() => {
    console.log('Process terminated');
  });
});

module.exports = app; 