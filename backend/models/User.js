const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  provider: {
    type: String,
    enum: ['local', 'google'],
    default: 'local',
    index: true
  },
  googleId: {
    type: String,
    index: true,
    sparse: true
  },
  password: {
    type: String,
    required: function () { return this.provider === 'local' }
  },
  skills: [{
    skillId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill'
    },
    proficiency: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced'],
      default: 'Beginner'
    }
  }],
  interests: [String],
  preferredJobType: {
    type: String,
    enum: ['Full-time', 'Internship', 'Freelance', 'Remote'],
    default: 'Full-time'
  },
  completedRoadmaps: [{
    roadmapId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Roadmap'
    },
    progress: {
      type: Number,
      default: 0
    },
    completedSteps: [Number]
  }],
  badges: [String],
  profile: {
    avatar: String,
    bio: String,
    location: String,
    website: String,
    linkedin: String,
    github: String,
    phone: String,
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', 'Prefer not to say']
    },
    experience: {
      type: String,
      enum: ['Student', 'Entry Level', 'Mid Level', 'Senior Level', 'Executive'],
      default: 'Student'
    },
    // Student-specific fields
    education: {
      currentLevel: {
        type: String,
        enum: ['High School', 'Undergraduate', 'Graduate', 'PhD', 'Bootcamp', 'Self-taught']
      },
      institution: String,
      major: String,
      graduationYear: Number,
      gpa: Number,
      achievements: [String]
    },
    careerGoals: {
      targetRoles: [String],
      industries: [String],
      salaryExpectation: {
        min: Number,
        max: Number,
        currency: {
          type: String,
          default: 'USD'
        }
      },
      workPreference: {
        type: String,
        enum: ['Remote', 'Hybrid', 'On-site', 'Flexible'],
        default: 'Flexible'
      },
      relocate: {
        type: Boolean,
        default: false
      }
    },
    languages: [{
      language: String,
      proficiency: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced', 'Native']
      }
    }],
    certifications: [{
      name: String,
      issuer: String,
      dateObtained: Date,
      expiryDate: Date,
      credentialId: String,
      url: String
    }],
    projects: [{
      title: String,
      description: String,
      technologies: [String],
      githubUrl: String,
      url: String,
      startDate: Date,
      endDate: Date,
      featured: {
        type: Boolean,
        default: false
      }
    }],
    preferences: {
      notifications: {
        email: {
          type: Boolean,
          default: true
        },
        push: {
          type: Boolean,
          default: true
        },
        jobAlerts: {
          type: Boolean,
          default: true
        }
      },
      privacy: {
        profileVisibility: {
          type: String,
          enum: ['Public', 'Private', 'Connections Only'],
          default: 'Public'
        },
        showEmail: {
          type: Boolean,
          default: false
        },
        showPhone: {
          type: Boolean,
          default: false
        }
      }
    }
  },
  preferences: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    jobAlerts: {
      type: Boolean,
      default: true
    },
    skillReminders: {
      type: Boolean,
      default: true
    }
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  passwordResetToken: String,
  passwordResetExpires: Date,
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
userSchema.index({ email: 1 });
userSchema.index({ 'skills.skillId': 1 });
userSchema.index({ lastActive: -1 });
userSchema.index({ googleId: 1 }, { sparse: true });

// Update the updatedAt field on save
userSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  if (this.isModified() && !this.isNew) {
    this.lastActive = Date.now();
  }
  next();
});

module.exports = mongoose.model('User', userSchema);