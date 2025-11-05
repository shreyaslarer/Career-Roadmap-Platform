# API Documentation

## Authentication Endpoints

### POST /api/auth/register
Register a new user
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### POST /api/auth/login
Login user
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

## User Endpoints

### GET /api/users/profile
Get user profile (requires auth)

### PUT /api/users/skills
Update user skills (requires auth)
```json
{
  "skills": [
    {
      "skillId": "skill_id_here",
      "proficiency": "Beginner"
    }
  ]
}
```

## Skills Endpoints

### GET /api/skills
Get all skills
Query params: `category`, `search`

### GET /api/skills/:id
Get skill by ID

## Careers Endpoints

### POST /api/careers/match
Get career matches for user skills
```json
{
  "userSkills": ["skill_id_1", "skill_id_2"]
}
```

### GET /api/careers
Get all careers

## Jobs Endpoints

### POST /api/jobs/match
Get job matches for user skills
```json
{
  "userSkills": ["JavaScript", "React"],
  "jobType": "Full-time",
  "location": "Remote"
}
```

### GET /api/jobs
Get all jobs
Query params: `page`, `limit`, `jobType`, `location`

### POST /api/jobs/fetch/findwork
Fetch jobs from Findwork API and store them in the database. Requires `FINDWORK_API_KEY` in backend environment or pass `apiKey` in the request body.

Request body (all optional unless noted):
```json
{
  "keywords": "react developer",        // string or array of strings
  "location": "Remote",                // string
  "remote": true,                        // boolean
  "jobType": "Full-time",              // one of: Full-time, Part-time, Internship, Contract, Freelance
  "page": 1,                             // number
  "apiKey": "override-key-optional"     // optional override of server env key
}
```

Response:
```json
{
  "message": "Fetched <N> Findwork jobs",
  "jobs": [
    {
      "_id": "...",
      "title": "...",
      "company": "...",
      "location": "...",
      "jobType": "Full-time",
      "description": "...",
      "requiredSkills": ["react", "javascript"],
      "applyLink": "https://...",
      "source": "Findwork",
      "postedDate": "2025-08-31T00:00:00.000Z",
      "isActive": true,
      "createdAt": "2025-08-31T00:00:00.000Z"
    }
  ]
}
```

## AI Endpoints

### POST /api/ai/generate-roadmap
Generate AI roadmap
```json
{
  "currentSkills": ["JavaScript", "HTML"],
  "targetCareer": "Frontend Developer",
  "timeframe": "3 months"
}
```

### POST /api/ai/skill-gap
Get skill gap analysis
```json
{
  "userSkills": ["JavaScript", "HTML"],
  "targetCareer": "Full Stack Developer"
}
```