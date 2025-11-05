const mongoose = require('mongoose');

const jobApplicationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  status: {
    type: String,
    enum: ['Applied', 'Under Review', 'Interview Scheduled', 'Rejected', 'Accepted'],
    default: 'Applied'
  },
  appliedAt: {
    type: Date,
    default: Date.now
  },
  notes: String,
  interviewDate: Date,
  feedback: String,
  skillsMatched: [{
    skillName: String,
    userLevel: String,
    requiredLevel: String,
    isMatch: Boolean
  }],
  matchScore: {
    type: Number,
    min: 0,
    max: 100
  },
  resumeVersion: String, // Track which resume version was used
  coverLetter: String,
  followUpDates: [Date],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for efficient queries
jobApplicationSchema.index({ userId: 1, jobId: 1 }, { unique: true });
jobApplicationSchema.index({ userId: 1, status: 1 });

jobApplicationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('JobApplication', jobApplicationSchema);