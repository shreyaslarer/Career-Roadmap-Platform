const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

// Import configurations and middleware
const { connectDB, checkDatabaseConnection, getDatabaseStatus } = require('./config/database');
const { apiLimiter } = require('./middleware/rateLimiter');

const app = express();

// Security middleware
app.use(helmet());

// Logging middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// CORS middleware
app.use(require('cors')({
  origin: process.env.NODE_ENV === 'development' 
    ? ['http://localhost:3000', 'http://localhost:5173', 'http://localhost:3001']
    : process.env.CORS_ORIGIN?.split(',') || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json({ 
  limit: process.env.MAX_FILE_SIZE || '10mb' 
}));
app.use(express.urlencoded({ extended: true }));

// Rate limiting
app.use('/api/', apiLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  const dbStatus = getDatabaseStatus();
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: dbStatus
  });
});

// Database status endpoint
app.get('/api/status/database', (req, res) => {
  const dbStatus = getDatabaseStatus();
  if (dbStatus.isConnected) {
    res.status(200).json({
      status: 'connected',
      ...dbStatus
    });
  } else {
    res.status(503).json({
      error: 'DATABASE_CONNECTION_ERROR',
      status: 'disconnected',
      message: 'Database connection is not available',
      type: 'database',
      ...dbStatus
    });
  }
});

// API Routes with database connection check
app.use('/api/auth', checkDatabaseConnection, require('./routes/auth'));
app.use('/api/users', checkDatabaseConnection, require('./routes/users'));
app.use('/api/profile', checkDatabaseConnection, require('./routes/profile'));
app.use('/api/skills', checkDatabaseConnection, require('./routes/skills'));
app.use('/api/careers', checkDatabaseConnection, require('./routes/careers'));
app.use('/api/jobs', checkDatabaseConnection, require('./routes/jobs'));
app.use('/api/roadmaps', checkDatabaseConnection, require('./routes/roadmaps'));
app.use('/api/job-applications', checkDatabaseConnection, require('./routes/jobApplications'));
app.use('/api/ai', checkDatabaseConnection, require('./routes/ai'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  // Check if it's a database-related error
  if (err.name === 'MongooseError' || 
      err.name === 'MongoError' || 
      err.message?.includes('MongoDB') ||
      err.message?.includes('database') ||
      err.code === 'ECONNREFUSED') {
    return res.status(503).json({
      error: 'DATABASE_CONNECTION_ERROR',
      message: 'Database connection is not available. Please try again later.',
      type: 'database'
    });
  }
  
  if (process.env.NODE_ENV === 'development') {
    res.status(500).json({
      message: err.message,
      stack: err.stack,
      type: 'server'
    });
  } else {
    res.status(500).json({
      message: 'Something went wrong!',
      type: 'server'
    });
  }
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    message: 'Route not found'
  });
});

// Connect to database
connectDB();

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});