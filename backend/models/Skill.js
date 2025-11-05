const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  skillName: {
    type: String,
    required: true,
    unique: true
  },
  category: {
    type: String,
    enum: ['Technical', 'Soft Skills', 'Creative', 'Business'],
    required: true
  },
  description: String,
  relatedCareers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Career'
  }],
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Skill'
  }],
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  estimatedLearningTime: String, // e.g., "2 weeks", "1 month"
  resources: [{
    title: String,
    url: String,
    type: {
      type: String,
      enum: ['Course', 'Tutorial', 'Documentation', 'Book', 'Video']
    },
    isFree: {
      type: Boolean,
      default: true
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    provider: String // e.g., "Coursera", "YouTube", "freeCodeCamp"
  }],
  tags: [String], // e.g., ["frontend", "web-development", "programming"]
  aliases: [String], // e.g., ["JS", "Javascript", "ECMAScript"]
  externalIds: {
    onet: String,
    esco: String,
    indeed: String,
    linkedin: String
  },
  popularity: {
    type: Number,
    default: 0
  },
  demandScore: {
    type: Number,
    default: 0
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
skillSchema.index({ skillName: 'text', description: 'text' });
skillSchema.index({ category: 1, difficulty: 1 });
skillSchema.index({ popularity: -1 });
skillSchema.index({ aliases: 1 });

skillSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Skill', skillSchema);