# CoachAI - AI-Powered Fitness Coaching Application

CoachAI is a comprehensive MERN stack fitness coaching application that combines artificial intelligence with personalized workout planning, goal tracking, and progress monitoring.

## 🚀 Features

### Core Features
- **User Authentication & Profile Management**
  - Secure registration and login
  - Profile customization with fitness preferences
  - Password management and account settings

- **AI-Powered Fitness Coaching**
  - Intelligent workout recommendations
  - Personalized nutrition advice
  - Progress insights and analytics
  - Chat-based coaching interface

- **Goal Management**
  - Create and track fitness goals
  - Multiple goal types (target, habit, milestone)
  - Progress visualization
  - Goal analytics and insights

- **Workout Management**
  - Create custom workouts
  - Exercise tracking and logging
  - Workout templates and sharing
  - Performance analytics

- **Progress Tracking**
  - Visual progress charts
  - Streak tracking
  - Performance metrics
  - Achievement system

### Technical Features
- **Modern Tech Stack**
  - MERN (MongoDB, Express.js, React, Node.js)
  - JWT Authentication
  - Real-time updates
  - Responsive design

- **Security & Performance**
  - Rate limiting
  - Input validation
  - Error handling
  - Optimized queries

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **MongoDB** (v5 or higher)
- **npm** or **yarn**

## 🛠️ Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd CoachAI
```

### 2. Install dependencies
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Environment Setup

#### Backend Environment
Create a `.env` file in the `backend` directory:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/coachai
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=30d
BCRYPT_ROUNDS=12
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

#### Frontend Environment
Create a `.env` file in the `frontend` directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. Start MongoDB
Make sure MongoDB is running on your system:

```bash
# Start MongoDB service
mongod
```

### 5. Run the application

#### Development Mode
```bash
# From the root directory
npm run dev
```

This will start both the backend (port 5000) and frontend (port 3000) in development mode.

#### Production Mode
```bash
# Build the frontend
cd frontend
npm run build

# Start the backend
cd ../backend
npm start
```

## 🏗️ Project Structure

```
CoachAI/
├── backend/                 # Backend API
│   ├── config/             # Database configuration
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── server.js          # Express server
│   └── package.json
├── frontend/              # React frontend
│   ├── public/           # Static files
│   ├── src/              # Source code
│   │   ├── api/          # API functions
│   │   ├── components/   # React components
│   │   ├── contexts/     # React contexts
│   │   ├── pages/        # Page components
│   │   └── App.js        # Main app component
│   └── package.json
└── package.json          # Root package.json
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/password` - Change password
- `POST /api/auth/logout` - Logout user

### Goals
- `POST /api/goals` - Create goal
- `GET /api/goals` - Get user goals
- `GET /api/goals/:id` - Get single goal
- `PUT /api/goals/:id` - Update goal
- `DELETE /api/goals/:id` - Delete goal
- `PUT /api/goals/:id/progress` - Update progress

### Workouts
- `POST /api/workouts` - Create workout
- `GET /api/workouts` - Get user workouts
- `GET /api/workouts/:id` - Get single workout
- `PUT /api/workouts/:id` - Update workout
- `DELETE /api/workouts/:id` - Delete workout
- `PUT /api/workouts/:id/start` - Start workout
- `PUT /api/workouts/:id/complete` - Complete workout

### Chat/AI
- `POST /api/chat/message` - Send message to AI
- `POST /api/chat/recommend-workout` - Get workout recommendation
- `POST /api/chat/nutrition-advice` - Get nutrition advice
- `GET /api/chat/progress-insights` - Get progress insights

## 🎨 UI Components

The application uses a modern, responsive design with:

- **Tailwind CSS** for styling
- **React Hook Form** for form handling
- **React Query** for data fetching
- **Framer Motion** for animations
- **Recharts** for data visualization
- **Lucide React** for icons

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Input validation and sanitization
- Rate limiting
- CORS protection
- Helmet.js security headers

## 📊 Database Schema

### User Model
- Basic info (name, email, password)
- Fitness profile (age, height, weight, fitness level)
- Preferences (workout duration, days, types)
- Statistics (total workouts, streaks, etc.)

### Goal Model
- Goal details (title, description, category)
- Progress tracking (current value, target, percentage)
- Milestones and notes
- Status and priority

### Workout Model
- Workout details (title, type, difficulty)
- Exercise tracking (sets, reps, weight, duration)
- Performance metrics (heart rate, calories, rating)
- Status and scheduling

## 🚀 Deployment

### Backend Deployment
1. Set up environment variables for production
2. Configure MongoDB connection
3. Deploy to your preferred platform (Heroku, AWS, etc.)

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy the `build` folder to your hosting service
3. Configure environment variables

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed information

## 🔮 Future Enhancements

- Real-time notifications
- Social features (friends, challenges)
- Integration with fitness devices
- Advanced AI coaching
- Mobile app development
- Video workout guides
- Meal planning features

---

**CoachAI** - Your Personal AI Fitness Coach 🏃‍♂️💪 