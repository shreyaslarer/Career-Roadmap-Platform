const mongoose = require('mongoose');

const careerSchema = new mongoose.Schema({
  careerName: {
    type: String,
    required: true,
    unique: true
  },
  description: String,
  requiredSkills: [{
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill'
    },
    importance: {
      type: String,
      enum: ['Essential', 'Important', 'Nice-to-have'],
      default: 'Important'
    }
  }],
  avgSalary: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'USD'
    }
  },
  jobGrowth: String, // e.g., "15% growth expected"
  workEnvironment: [String], // e.g., ["Remote", "Office", "Hybrid"]
  industries: [String], // e.g., ["Tech", "Finance", "Healthcare"]
  alternativePaths: [{
    path: String, // e.g., "Freelancing", "Startup", "Research"
    description: String
  }],
  experienceLevel: {
    type: String,
    enum: ['Entry Level', 'Mid Level', 'Senior Level', 'Executive'],
    default: 'Entry Level'
  },
  educationRequirements: [String],
  certifications: [String],
  relatedCareers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Career'
  }],
  marketDemand: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Very High'],
    default: 'Medium'
  },
  tags: [String],
  aliases: [String],
  externalIds: {
    onet: String,
    esco: String,
    indeed: String,
    linkedin: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
careerSchema.index({ careerName: 'text', description: 'text' });
careerSchema.index({ 'requiredSkills.skillId': 1 });
careerSchema.index({ experienceLevel: 1 });
careerSchema.index({ marketDemand: -1 });
careerSchema.index({ aliases: 1 });

careerSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Career', careerSchema);