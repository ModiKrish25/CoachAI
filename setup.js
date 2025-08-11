#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up CoachAI...\n');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

const log = (message, color = 'reset') => {
  console.log(`${colors[color]}${message}${colors.reset}`);
};

const logStep = (step) => {
  log(`\n${step}`, 'cyan');
};

const logSuccess = (message) => {
  log(`✅ ${message}`, 'green');
};

const logError = (message) => {
  log(`❌ ${message}`, 'red');
};

const logWarning = (message) => {
  log(`⚠️  ${message}`, 'yellow');
};

const logInfo = (message) => {
  log(`ℹ️  ${message}`, 'blue');
};

// Check if Node.js is installed
const checkNodeVersion = () => {
  try {
    const version = process.version;
    const majorVersion = parseInt(version.slice(1).split('.')[0]);
    
    if (majorVersion < 16) {
      logError('Node.js version 16 or higher is required');
      logInfo(`Current version: ${version}`);
      process.exit(1);
    }
    
    logSuccess(`Node.js version: ${version}`);
  } catch (error) {
    logError('Could not determine Node.js version');
    process.exit(1);
  }
};

// Check if npm is available
const checkNpm = () => {
  try {
    const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
    logSuccess(`npm version: ${npmVersion}`);
  } catch (error) {
    logError('npm is not available');
    process.exit(1);
  }
};

// Create environment files
const createEnvFiles = () => {
  logStep('Creating environment files...');
  
  // Backend .env
  const backendEnv = `NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/coachai
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=30d
BCRYPT_ROUNDS=12
CORS_ORIGIN=http://localhost:3000
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100`;

  const backendEnvPath = path.join(__dirname, 'backend', '.env');
  
  if (!fs.existsSync(backendEnvPath)) {
    fs.writeFileSync(backendEnvPath, backendEnv);
    logSuccess('Created backend/.env');
  } else {
    logWarning('backend/.env already exists');
  }

  // Frontend .env
  const frontendEnv = `REACT_APP_API_URL=http://localhost:5000/api`;
  const frontendEnvPath = path.join(__dirname, 'frontend', '.env');
  
  if (!fs.existsSync(frontendEnvPath)) {
    fs.writeFileSync(frontendEnvPath, frontendEnv);
    logSuccess('Created frontend/.env');
  } else {
    logWarning('frontend/.env already exists');
  }
};

// Install dependencies
const installDependencies = () => {
  logStep('Installing dependencies...');
  
  try {
    // Install root dependencies
    logInfo('Installing root dependencies...');
    execSync('npm install', { stdio: 'inherit' });
    logSuccess('Root dependencies installed');
    
    // Install backend dependencies
    logInfo('Installing backend dependencies...');
    execSync('npm install', { cwd: path.join(__dirname, 'backend'), stdio: 'inherit' });
    logSuccess('Backend dependencies installed');
    
    // Install frontend dependencies
    logInfo('Installing frontend dependencies...');
    execSync('npm install', { cwd: path.join(__dirname, 'frontend'), stdio: 'inherit' });
    logSuccess('Frontend dependencies installed');
    
  } catch (error) {
    logError('Failed to install dependencies');
    logError(error.message);
    process.exit(1);
  }
};

// Check MongoDB
const checkMongoDB = () => {
  logStep('Checking MongoDB...');
  
  try {
    execSync('mongod --version', { stdio: 'pipe' });
    logSuccess('MongoDB is installed');
    logInfo('Make sure MongoDB is running: mongod');
  } catch (error) {
    logWarning('MongoDB is not installed or not in PATH');
    logInfo('Please install MongoDB: https://docs.mongodb.com/manual/installation/');
  }
};

// Display next steps
const displayNextSteps = () => {
  logStep('Setup Complete! 🎉');
  
  log('\nNext steps:', 'bright');
  log('1. Start MongoDB:', 'yellow');
  log('   mongod', 'cyan');
  
  log('\n2. Start the application:', 'yellow');
  log('   npm run dev', 'cyan');
  
  log('\n3. Open your browser:', 'yellow');
  log('   http://localhost:3000', 'cyan');
  
  log('\n4. API Documentation:', 'yellow');
  log('   http://localhost:5000/api', 'cyan');
  
  log('\n5. Health Check:', 'yellow');
  log('   http://localhost:5000/health', 'cyan');
  
  log('\nHappy coding! 💪', 'green');
};

// Main setup function
const setup = async () => {
  try {
    log('🏃‍♂️ CoachAI Setup Script', 'bright');
    log('========================', 'bright');
    
    checkNodeVersion();
    checkNpm();
    createEnvFiles();
    installDependencies();
    checkMongoDB();
    displayNextSteps();
    
  } catch (error) {
    logError('Setup failed');
    logError(error.message);
    process.exit(1);
  }
};

// Run setup
setup(); 