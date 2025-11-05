# Database Schema Documentation

## Overview
The Skill-to-Career Mapper uses MongoDB with Mongoose ODM. The database is designed to handle user profiles, skills tracking, career matching, job applications, and analytics.

## Collections

### 1. Users
**Purpose**: Store user account information and preferences
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  skills: [{
    skillId: ObjectId (ref: Skill),
    proficiency: Enum['Beginner', 'Intermediate', 'Advanced']
  }],
  interests: [String],
  preferredJobType: Enum['Full-time', 'Internship', 'Freelance', 'Remote'],
  completedRoadmaps: [{
    roadmapId: ObjectId (ref: Roadmap),
    progress: Number (0-100),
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
    experience: Enum['Student', '0-1 years', '1-3 years', '3-5 years', '5+ years']
  },
  preferences: {
    emailNotifications: Boolean,
    jobAlerts: Boolean,
    skillReminders: Boolean
  },
  lastActive: Date,
  isEmailVerified: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### 2. Skills
**Purpose**: Master list of all skills with metadata
```javascript
{
  _id: ObjectId,
  skillName: String (unique),
  category: Enum['Technical', 'Soft Skills', 'Creative', 'Business'],
  description: String,
  difficulty: Enum['Beginner', 'Intermediate', 'Advanced'],
  estimatedLearningTime: String,
  prerequisites: [ObjectId] (ref: Skill),
  resources: [{
    title: String,
    url: String,
    type: Enum['Course', 'Tutorial', 'Documentation', 'Book', 'Video'],
    isFree: Boolean,
    rating: Number (1-5),
    provider: String
  }],
  tags: [String],
  popularity: Number,
  demandScore: Number,
  relatedCareers: [ObjectId] (ref: Career),
  createdAt: Date,
  updatedAt: Date
}
```

### 3. Careers
**Purpose**: Career paths with requirements and information
```javascript
{
  _id: ObjectId,
  careerName: String (unique),
  description: String,
  requiredSkills: [{
    skillId: ObjectId (ref: Skill),
    importance: Enum['Essential', 'Important', 'Nice-to-have']
  }],
  avgSalary: {
    min: Number,
    max: Number,
    currency: String
  },
  jobGrowth: String,
  workEnvironment: [String],
  industries: [String],
  experienceLevel: Enum['Entry Level', 'Mid Level', 'Senior Level', 'Executive'],
  educationRequirements: [String],
  certifications: [String],
  relatedCareers: [ObjectId] (ref: Career),
  marketDemand: Enum['Low', 'Medium', 'High', 'Very High'],
  alternativePaths: [{
    path: String,
    description: String
  }],
  tags: [String],
  createdAt: Date,
  updatedAt: Date
}
```

### 4. Jobs
**Purpose**: Job listings from various sources
```javascript
{
  _id: ObjectId,
  title: String,
  company: String,
  location: String,
  jobType: Enum['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance'],
  description: String,
  requiredSkills: [String],
  preferredSkills: [String],
  salary: {
    min: Number,
    max: Number,
    currency: String
  },
  applyLink: String,
  source: Enum['LinkedIn', 'Internshala', 'Indeed', 'Manual'],
  isActive: Boolean,
  postedDate: Date,
  expiryDate: Date,
  createdAt: Date
}
```

### 5. Roadmaps
**Purpose**: Learning paths for career development
```javascript
{
  _id: ObjectId,
  careerName: String,
  targetRole: String,
  estimatedDuration: String,
  difficulty: Enum['Beginner', 'Intermediate', 'Advanced'],
  steps: [{
    stepNumber: Number,
    title: String,
    description: String,
    skillsToLearn: [ObjectId] (ref: Skill),
    estimatedTime: String,
    resources: [{
      title: String,
      url: String,
      type: String
    }],
    projects: [{
      title: String,
      description: String,
      difficulty: String
    }]
  }],
  prerequisites: [ObjectId] (ref: Skill),
  createdBy: Enum['AI', 'Manual'],
  createdAt: Date
}
```

### 6. UserProgress
**Purpose**: Track individual skill progress
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  skillId: ObjectId (ref: Skill),
  currentLevel: Enum['Beginner', 'Intermediate', 'Advanced'],
  targetLevel: Enum['Beginner', 'Intermediate', 'Advanced'],
  progress: Number (0-100),
  timeSpent: Number (minutes),
  lastPracticed: Date,
  completedResources: [{
    resourceId: String,
    completedAt: Date,
    rating: Number (1-5)
  }],
  achievements: [{
    type: String,
    achievedAt: Date
  }],
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

### 7. JobApplications
**Purpose**: Track user job applications
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  jobId: ObjectId (ref: Job),
  status: Enum['Applied', 'Under Review', 'Interview Scheduled', 'Rejected', 'Accepted'],
  appliedAt: Date,
  notes: String,
  interviewDate: Date,
  feedback: String,
  skillsMatched: [{
    skillName: String,
    userLevel: String,
    requiredLevel: String,
    isMatch: Boolean
  }],
  matchScore: Number (0-100),
  resumeVersion: String,
  coverLetter: String,
  followUpDates: [Date],
  updatedAt: Date
}
```

### 8. Notifications
**Purpose**: User notifications and alerts
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  type: Enum['job_match', 'skill_reminder', 'roadmap_update', 'achievement', 'system'],
  title: String,
  message: String,
  data: Mixed,
  isRead: Boolean,
  priority: Enum['low', 'medium', 'high'],
  actionUrl: String,
  expiresAt: Date,
  createdAt: Date
}
```

### 9. Analytics
**Purpose**: Track user behavior and system metrics
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  eventType: Enum['user_registration', 'skill_added', 'career_viewed', 'job_viewed', 'job_applied', 'roadmap_started', 'roadmap_completed', 'ai_query', 'login', 'logout'],
  eventData: Mixed,
  sessionId: String,
  ipAddress: String,
  userAgent: String,
  timestamp: Date,
  date: String (YYYY-MM-DD),
  hour: Number (0-23)
}
```

## Indexes

### Performance Indexes
- Users: `email`, `skills.skillId`, `lastActive`
- Skills: `skillName (text)`, `category + difficulty`, `popularity`
- Careers: `careerName (text)`, `requiredSkills.skillId`, `experienceLevel`, `marketDemand`
- Jobs: `jobType + location`, `requiredSkills`, `isActive + postedDate`
- UserProgress: `userId + skillId (compound unique)`, `userId + updatedAt`
- JobApplications: `userId + jobId (compound unique)`, `userId + status`
- Notifications: `userId + isRead`, `userId + createdAt`
- Analytics: `eventType + timestamp`, `userId + timestamp`, `date + eventType`

### TTL Indexes
- Analytics: Auto-delete after 1 year
- Notifications: Auto-delete based on `expiresAt`

## Relationships

```
User ──┬── UserProgress ── Skill
       ├── JobApplications ── Job
       ├── Notifications
       ├── Analytics
       └── CompletedRoadmaps ── Roadmap

Career ── RequiredSkills ── Skill
Roadmap ── Steps ── SkillsToLearn ── Skill
```

## Data Validation

- All required fields enforced at schema level
- Enum values strictly validated
- Email uniqueness enforced
- Progress values constrained (0-100)
- Ratings constrained (1-5)
- Proper ObjectId references

## Scaling Considerations

- Compound indexes for efficient queries
- TTL indexes for automatic cleanup
- Text indexes for search functionality
- Separate analytics collection for performance
- Pagination support in API endpoints