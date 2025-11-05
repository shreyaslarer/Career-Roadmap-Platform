const mongoose = require('mongoose');

const analyticsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  eventType: {
    type: String,
    enum: [
      'user_registration',
      'skill_added',
      'career_viewed',
      'job_viewed',
      'job_applied',
      'roadmap_started',
      'roadmap_completed',
      'ai_query',
      'login',
      'logout'
    ],
    required: true
  },
  eventData: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  sessionId: String,
  ipAddress: String,
  userAgent: String,
  timestamp: {
    type: Date,
    default: Date.now
  },
  // Aggregated data for performance
  date: {
    type: String, // YYYY-MM-DD format
    required: true
  },
  hour: {
    type: Number,
    min: 0,
    max: 23
  }
});

// Indexes for analytics queries
analyticsSchema.index({ eventType: 1, timestamp: -1 });
analyticsSchema.index({ userId: 1, timestamp: -1 });
analyticsSchema.index({ date: 1, eventType: 1 });

// TTL index to auto-delete old analytics data (keep for 1 year)
analyticsSchema.index({ timestamp: 1 }, { expireAfterSeconds: 31536000 });

module.exports = mongoose.model('Analytics', analyticsSchema);