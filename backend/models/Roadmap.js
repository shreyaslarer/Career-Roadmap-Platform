const mongoose = require('mongoose');

const roadmapSchema = new mongoose.Schema({
  // User and Career Information
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  careerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Career',
    required: true
  },
  careerName: {
    type: String,
    required: true
  },
  
  // Roadmap Content
  introduction: {
    type: String,
    required: true
  },
  totalEstimatedTime: {
    type: String,
    required: true
  },
  
  // Learning Steps
  roadmapSteps: [{
    stepNumber: {
      type: Number,
      required: true
    },
    skillName: {
      type: String,
      required: true
    },
    importance: {
      type: String,
      enum: ['Essential', 'Important', 'Nice to have'],
      default: 'Important'
    },
    learningObjectives: [{
      type: String
    }],
    estimatedTime: {
      type: String,
      required: true
    },
    resources: [{
      title: {
        type: String,
        required: true
      },
      type: {
        type: String,
        required: true
      },
      url: {
        type: String,
        required: true
      },
      isFree: {
        type: Boolean,
        default: true
      },
      difficulty: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'],
        default: 'Beginner'
      }
    }],
    projects: [{
      title: {
        type: String,
        required: true
      },
      description: {
        type: String,
        required: true
      },
      difficulty: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'],
        default: 'Beginner'
      }
    }],
    assessmentMethods: [{
      type: String
    }],
    prerequisites: [{
      type: String
    }]
  }],
  
  // Milestones
  milestones: [{
    week: {
      type: Number,
      required: true
    },
    title: {
      type: String,
      required: true
    },
    description: {
      type: String,
      required: true
    },
    skillsCompleted: [{
      type: String
    }]
  }],
  
  // Success Tips
  successTips: [{
    type: String
  }],
  
  // Skill Gap Analysis
  skillGap: {
    matchPercentage: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },
    totalSkillsRequired: {
      type: Number,
      required: true
    },
    skillsLearned: {
      type: Number,
      required: true
    },
    skillsToLearn: {
      type: Number,
      required: true
    }
  },
  
  // User Skills Context
  userSkills: [{
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill'
    },
    skillName: String,
    proficiency: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced']
    }
  }],
  
  missingSkills: [{
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill'
    },
    skillName: String,
    importance: {
      type: String,
      enum: ['Essential', 'Important', 'Nice to have']
    }
  }],
  
  // Metadata
  createdBy: {
    type: String,
    enum: ['AI', 'Manual'],
    default: 'AI'
  },
  generatedAt: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  
  // Status and Progress
  status: {
    type: String,
    enum: ['Active', 'Completed', 'Paused', 'Archived'],
    default: 'Active'
  },
  
  completedSteps: [{
    stepNumber: Number,
    completedAt: Date
  }]
}, {
  timestamps: true
});

// Indexes for better query performance
roadmapSchema.index({ userId: 1, careerId: 1 });
roadmapSchema.index({ userId: 1, status: 1 });
roadmapSchema.index({ createdAt: -1 });

// Virtual for completion percentage
roadmapSchema.virtual('completionPercentage').get(function() {
  if (!this.roadmapSteps || this.roadmapSteps.length === 0) return 0;
  return Math.round((this.completedSteps.length / this.roadmapSteps.length) * 100);
});

module.exports = mongoose.model('Roadmap', roadmapSchema);