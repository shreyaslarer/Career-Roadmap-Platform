import axios from 'axios'
import { detectErrorType, ERROR_TYPES } from '../utils/errorHandler'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

// Create axios instance
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Enhanced error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorType = detectErrorType(error)
    
    // Handle authentication errors
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
      return Promise.reject(error)
    }
    
    // Handle database connection errors
    if (errorType === ERROR_TYPES.DATABASE || 
        error.response?.status === 503 ||
        error.response?.data?.error === 'DATABASE_CONNECTION_ERROR') {
      // Redirect to database error page for critical database issues
      console.log('Database connection error detected, redirecting to database error page');
      if (window.location.pathname !== '/database-error') {
        window.location.href = '/database-error'
      }
      return Promise.reject(error)
    }
    
    // Handle 404 errors for API endpoints
    if (error.response?.status === 404 && error.config?.url) {
      console.warn(`API endpoint not found: ${error.config.url}`)
      // Don't redirect to 404 page for API calls, let components handle it
    }
    
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  },
  
  register: async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password })
    return response.data
  },
  
  getProfile: async () => {
    const response = await api.get('/users/profile')
    return response.data
  },
  
  googleLogin: async (idToken) => {
    const response = await api.post('/auth/google', { idToken })
    return response.data
  }
}

// Skills API
export const skillsAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/skills', { params })
    return response.data
  },
  
  getById: async (id) => {
    const response = await api.get(`/skills/${id}`)
    return response.data
  },
  
  updateUserSkills: async (skills) => {
    const response = await api.put('/users/skills', { skills })
    return response.data
  }
}

// Careers API
export const careersAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/careers', { params })
    return response.data
  },
  
  getMatches: async (userSkills) => {
    const response = await api.post('/careers/match', { userSkills })
    return response.data
  },

  getById: async (id) => {
    const response = await api.get(`/careers/${id}`)
    return response.data
  }
}

// Jobs API
export const jobsAPI = {
  getAll: async (params = {}) => {
    const response = await api.get('/jobs', { params })
    return response.data
  },
  
  getMatches: async (userSkills, filters = {}) => {
    const response = await api.post('/jobs/match', { userSkills, ...filters })
    return response.data
  },
  
  fetchFindwork: async (options = {}) => {
    // options: { keywords, location, remote, jobType, page }
    const response = await api.post('/jobs/fetch/findwork', options)
    return response.data
  },

  // JSearch API integration
  searchJSearch: async (options = {}) => {
    // options: { query, location, remote, jobType, page, experienceLevel }
    const response = await api.post('/jobs/fetch/jsearch', options)
    return response.data
  },

  // Get job details from JSearch
  getJSearchJobDetails: async (jobId) => {
    const response = await api.get(`/jobs/jsearch/${jobId}`)
    return response.data
  }
}

// Profile API
export const profileAPI = {
  getProfile: async () => {
    const response = await api.get('/profile')
    return response.data
  },
  
  updateBasic: async (profileData) => {
    const response = await api.put('/profile/basic', profileData)
    return response.data
  },
  
  updateEducation: async (educationData) => {
    const response = await api.put('/profile/education', educationData)
    return response.data
  },
  
  updateCareerGoals: async (careerGoalsData) => {
    const response = await api.put('/profile/career-goals', careerGoalsData)
    return response.data
  },
  
  updateLanguages: async (languagesData) => {
    const response = await api.put('/profile/languages', languagesData)
    return response.data
  },
  
  updateCertifications: async (certificationsData) => {
    const response = await api.put('/profile/certifications', certificationsData)
    return response.data
  },
  
  updateProjects: async (projectsData) => {
    const response = await api.put('/profile/projects', projectsData)
    return response.data
  },
  
  updatePreferences: async (preferencesData) => {
    const response = await api.put('/profile/preferences', preferencesData)
    return response.data
  }
}

// Roadmaps API
export const roadmapsAPI = {
  // Generate new roadmap
  generate: async (careerId, userSkills, missingSkills, matchPercentage) => {
    const response = await api.post('/roadmaps/generate', {
      careerId,
      userSkills,
      missingSkills,
      matchPercentage
    })
    return response.data
  },

  // Get user's saved roadmaps
  getMyRoadmaps: async () => {
    const response = await api.get('/roadmaps/my-roadmaps')
    return response.data
  },

  // Get specific roadmap by ID
  getById: async (id) => {
    const response = await api.get(`/roadmaps/${id}`)
    return response.data
  },

  // Update roadmap progress
  updateProgress: async (id, stepNumber, completed) => {
    const response = await api.patch(`/roadmaps/${id}/progress`, {
      stepNumber,
      completed
    })
    return response.data
  },

  // Delete roadmap
  delete: async (id) => {
    const response = await api.delete(`/roadmaps/${id}`)
    return response.data
  },

  // Create manual roadmap
  create: async (roadmapData) => {
    const response = await api.post('/roadmaps', roadmapData)
    return response.data
  },

  // Legacy - get by career name (for backward compatibility)
  getByCareer: async (careerName) => {
    const response = await api.get(`/roadmaps/career/${careerName}`)
    return response.data
  }
}

// Job Applications API
export const jobApplicationsAPI = {
  // Search jobs for a specific career
  searchJobs: async (careerId, filters = {}) => {
    const response = await api.post('/job-applications/search', {
      careerId,
      ...filters
    })
    return response.data
  },

  // Get job details by ID
  getJobDetails: async (jobId) => {
    const response = await api.get(`/job-applications/job/${jobId}`)
    return response.data
  },

  // Check user eligibility for job applications
  checkEligibility: async (careerId) => {
    const response = await api.post('/job-applications/check-eligibility', {
      careerId
    })
    return response.data
  },

  // Record job application
  applyForJob: async (jobData) => {
    const response = await api.post('/job-applications/apply', jobData)
    return response.data
  },

  // Get application history
  getApplicationHistory: async () => {
    const response = await api.get('/job-applications/history')
    return response.data
  }
}

// AI API
export const aiAPI = {
  generateRoadmap: async (currentSkills, targetCareer, timeframe) => {
    const response = await api.post('/ai/generate-roadmap', {
      currentSkills,
      targetCareer,
      timeframe
    })
    return response.data
  },
  
  getSkillGap: async (userSkills, targetCareer) => {
    const response = await api.post('/ai/skill-gap', {
      userSkills,
      targetCareer
    })
    return response.data
  }
}

export default api