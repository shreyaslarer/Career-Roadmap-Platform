const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  company: {
    type: String,
    required: true
  },
  location: String,
  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance'],
    required: true
  },
  description: String,
  requiredSkills: [String],
  preferredSkills: [String],
  salary: {
    min: Number,
    max: Number,
    currency: String
  },
  applyLink: String,
  source: {
    type: String,
    enum: ['LinkedIn', 'Internshala', 'Indeed', 'Manual', 'Findwork'],
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  postedDate: Date,
  expiryDate: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Job', jobSchema);