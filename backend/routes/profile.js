const express = require('express')
const { body, validationResult } = require('express-validator')
const rateLimit = require('express-rate-limit')
const User = require('../models/User')
const auth = require('../middleware/auth')

const router = express.Router()

// Rate limiting for profile updates
const profileUpdateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: 'Too many profile update attempts, please try again later.'
})

// Validation middleware
const validateBasicProfile = [
  body('name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
  body('profile.bio').optional().trim().isLength({ max: 500 }).withMessage('Bio must be less than 500 characters'),
  body('profile.location').optional().trim().isLength({ max: 100 }).withMessage('Location must be less than 100 characters'),
  body('profile.phone').optional().trim().matches(/^[\+]?[1-9][\d]{0,15}$/).withMessage('Please enter a valid phone number'),
  body('profile.website').optional().isURL().withMessage('Please enter a valid website URL'),
  body('profile.linkedin').optional().isURL().withMessage('Please enter a valid LinkedIn URL'),
  body('profile.github').optional().isURL().withMessage('Please enter a valid GitHub URL'),
  body('profile.dateOfBirth').optional().isISO8601().withMessage('Please enter a valid date'),
  body('profile.gender').optional().isIn(['Male', 'Female', 'Other', 'Prefer not to say']).withMessage('Please select a valid gender option'),
  body('profile.experience').optional().isIn(['Student', 'Entry Level', 'Mid Level', 'Senior Level', 'Executive']).withMessage('Please select a valid experience level')
]

const validateEducation = [
  body('profile.education.currentLevel').optional().isIn(['High School', 'Undergraduate', 'Graduate', 'PhD', 'Bootcamp', 'Self-taught']).withMessage('Please select a valid education level'),
  body('profile.education.institution').optional().trim().isLength({ max: 200 }).withMessage('Institution name must be less than 200 characters'),
  body('profile.education.major').optional().trim().isLength({ max: 100 }).withMessage('Major must be less than 100 characters'),
  body('profile.education.graduationYear').optional().isInt({ min: 1950, max: 2050 }).withMessage('Please enter a valid graduation year'),
  body('profile.education.gpa').optional().isFloat({ min: 0, max: 4 }).withMessage('GPA must be between 0 and 4'),
  body('profile.education.achievements').optional().isArray().withMessage('Achievements must be an array'),
  body('profile.education.achievements.*').optional().trim().isLength({ min: 1, max: 200 }).withMessage('Each achievement must be between 1 and 200 characters')
]

const validateCareerGoals = [
  body('profile.careerGoals.targetRoles').optional().isArray().withMessage('Target roles must be an array'),
  body('profile.careerGoals.targetRoles.*').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Each target role must be between 1 and 100 characters'),
  body('profile.careerGoals.industries').optional().isArray().withMessage('Industries must be an array'),
  body('profile.careerGoals.industries.*').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Each industry must be between 1 and 100 characters'),
  body('profile.careerGoals.salaryExpectation.min').optional().isInt({ min: 0 }).withMessage('Minimum salary must be a positive number'),
  body('profile.careerGoals.salaryExpectation.max').optional().isInt({ min: 0 }).withMessage('Maximum salary must be a positive number'),
  body('profile.careerGoals.workPreference').optional().isIn(['Remote', 'Hybrid', 'On-site', 'Flexible']).withMessage('Please select a valid work preference'),
  body('profile.careerGoals.relocate').optional().isBoolean().withMessage('Relocate preference must be true or false')
]

const validateLanguages = [
  body('profile.languages').optional().isArray().withMessage('Languages must be an array'),
  body('profile.languages.*.language').optional().trim().isLength({ min: 1, max: 50 }).withMessage('Language name must be between 1 and 50 characters'),
  body('profile.languages.*.proficiency').optional().isIn(['Beginner', 'Intermediate', 'Advanced', 'Native']).withMessage('Please select a valid proficiency level')
]

const validateCertifications = [
  body('profile.certifications').optional().isArray().withMessage('Certifications must be an array'),
  body('profile.certifications.*.name').optional().trim().isLength({ min: 1, max: 200 }).withMessage('Certification name must be between 1 and 200 characters'),
  body('profile.certifications.*.issuer').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Issuer must be between 1 and 100 characters'),
  body('profile.certifications.*.dateObtained').optional().isISO8601().withMessage('Please enter a valid date'),
  body('profile.certifications.*.expiryDate').optional().isISO8601().withMessage('Please enter a valid expiry date'),
  body('profile.certifications.*.credentialId').optional().trim().isLength({ max: 100 }).withMessage('Credential ID must be less than 100 characters'),
  body('profile.certifications.*.url').optional().isURL().withMessage('Please enter a valid URL')
]

const validateProjects = [
  body('profile.projects').optional().isArray().withMessage('Projects must be an array'),
  body('profile.projects.*.title').optional().trim().isLength({ min: 1, max: 200 }).withMessage('Project title must be between 1 and 200 characters'),
  body('profile.projects.*.description').optional().trim().isLength({ max: 1000 }).withMessage('Project description must be less than 1000 characters'),
  body('profile.projects.*.technologies').optional().isArray().withMessage('Technologies must be an array'),
  body('profile.projects.*.technologies.*').optional().trim().isLength({ min: 1, max: 50 }).withMessage('Each technology must be between 1 and 50 characters'),
  body('profile.projects.*.url').optional().isURL().withMessage('Please enter a valid project URL'),
  body('profile.projects.*.githubUrl').optional().isURL().withMessage('Please enter a valid GitHub URL'),
  body('profile.projects.*.startDate').optional().isISO8601().withMessage('Please enter a valid start date'),
  body('profile.projects.*.endDate').optional().isISO8601().withMessage('Please enter a valid end date')
]

const validatePreferences = [
  body('profile.preferences.notifications.email').optional().isBoolean().withMessage('Email notification preference must be true or false'),
  body('profile.preferences.notifications.push').optional().isBoolean().withMessage('Push notification preference must be true or false'),
  body('profile.preferences.notifications.jobAlerts').optional().isBoolean().withMessage('Job alerts preference must be true or false'),
  body('profile.preferences.privacy.profileVisibility').optional().isIn(['Public', 'Private', 'Connections Only']).withMessage('Please select a valid profile visibility option'),
  body('profile.preferences.privacy.showEmail').optional().isBoolean().withMessage('Show email preference must be true or false'),
  body('profile.preferences.privacy.showPhone').optional().isBoolean().withMessage('Show phone preference must be true or false')
]

// Helper function to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    })
  }
  next()
}

// Test route
router.get('/test', auth, (req, res) => {
  res.json({
    success: true,
    message: 'Profile routes working',
    userId: req.user?.id,
    timestamp: new Date().toISOString()
  })
})

// GET /api/profile - Get user profile
router.get('/', auth, async (req, res) => {
  try {
    console.log('Getting profile for user:', req.user?.id)
    const user = await User.findById(req.user.id).select('-password')
    if (!user) {
      console.log('User not found:', req.user.id)
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    console.log('Found user:', user.name, user.email)
    res.json({
      success: true,
      user
    })
  } catch (error) {
    console.error('Get profile error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

// PUT /api/profile/basic - Update basic profile information
router.put('/basic', auth, async (req, res) => {
  try {
    console.log('=== PROFILE UPDATE START ===')
    console.log('User ID:', req.user?.id)
    console.log('Request body:', JSON.stringify(req.body, null, 2))
    
    if (!req.user?.id) {
      console.log('No user ID found in request')
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      })
    }
    
    const { name, profile } = req.body
    
    console.log('Looking for user with ID:', req.user.id)
    const user = await User.findById(req.user.id)
    
    if (!user) {
      console.log('User not found in database:', req.user.id)
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    console.log('Found user:', user.name, user.email)
    console.log('Current user profile:', JSON.stringify(user.profile, null, 2))

    // Update basic info
    if (name && name !== user.name) {
      console.log('Updating name from', user.name, 'to', name)
      user.name = name
    }
    
    // Update profile fields
    if (profile) {
      console.log('Updating profile fields...')
      if (!user.profile) {
        user.profile = {}
        console.log('Created new profile object')
      }
      
      Object.keys(profile).forEach(key => {
        if (profile[key] !== undefined) {
          console.log(`Setting profile.${key} =`, profile[key])
          user.profile[key] = profile[key]
        }
      })
    }

    console.log('Final user profile before save:', JSON.stringify(user.profile, null, 2))

    await user.save()
    console.log('User saved successfully')

    const updatedUser = await User.findById(user._id).select('-password')
    console.log('Retrieved updated user profile:', JSON.stringify(updatedUser.profile, null, 2))

    console.log('=== PROFILE UPDATE SUCCESS ===')
    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser
    })
  } catch (error) {
    console.error('=== PROFILE UPDATE ERROR ===')
    console.error('Error message:', error.message)
    console.error('Error stack:', error.stack)
    console.error('Error details:', error)
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    })
  }
})

// PUT /api/profile/education - Update education information
router.put('/education', auth, profileUpdateLimit, validateEducation, handleValidationErrors, async (req, res) => {
  try {
    const { profile } = req.body
    
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Update education
    user.profile = user.profile || {}
    user.profile.education = { ...user.profile.education, ...profile.education }

    await user.save()

    res.json({
      success: true,
      message: 'Education information updated successfully',
      user: await User.findById(user._id).select('-password')
    })
  } catch (error) {
    console.error('Update education error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

// PUT /api/profile/career-goals - Update career goals
router.put('/career-goals', auth, profileUpdateLimit, validateCareerGoals, handleValidationErrors, async (req, res) => {
  try {
    const { profile } = req.body
    
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Update career goals
    user.profile = user.profile || {}
    user.profile.careerGoals = { ...user.profile.careerGoals, ...profile.careerGoals }

    await user.save()

    res.json({
      success: true,
      message: 'Career goals updated successfully',
      user: await User.findById(user._id).select('-password')
    })
  } catch (error) {
    console.error('Update career goals error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

// PUT /api/profile/languages - Update languages
router.put('/languages', auth, profileUpdateLimit, validateLanguages, handleValidationErrors, async (req, res) => {
  try {
    const { profile } = req.body
    
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Update languages
    user.profile = user.profile || {}
    user.profile.languages = profile.languages

    await user.save()

    res.json({
      success: true,
      message: 'Languages updated successfully',
      user: await User.findById(user._id).select('-password')
    })
  } catch (error) {
    console.error('Update languages error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

// PUT /api/profile/certifications - Update certifications
router.put('/certifications', auth, profileUpdateLimit, validateCertifications, handleValidationErrors, async (req, res) => {
  try {
    const { profile } = req.body
    
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Update certifications
    user.profile = user.profile || {}
    user.profile.certifications = profile.certifications

    await user.save()

    res.json({
      success: true,
      message: 'Certifications updated successfully',
      user: await User.findById(user._id).select('-password')
    })
  } catch (error) {
    console.error('Update certifications error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

// PUT /api/profile/projects - Update projects
router.put('/projects', auth, profileUpdateLimit, validateProjects, handleValidationErrors, async (req, res) => {
  try {
    const { profile } = req.body
    
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Update projects
    user.profile = user.profile || {}
    user.profile.projects = profile.projects

    await user.save()

    res.json({
      success: true,
      message: 'Projects updated successfully',
      user: await User.findById(user._id).select('-password')
    })
  } catch (error) {
    console.error('Update projects error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

// PUT /api/profile/preferences - Update preferences
router.put('/preferences', auth, profileUpdateLimit, validatePreferences, handleValidationErrors, async (req, res) => {
  try {
    const { profile } = req.body
    
    const user = await User.findById(req.user.id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      })
    }

    // Update preferences
    user.profile = user.profile || {}
    user.profile.preferences = { ...user.profile.preferences, ...profile.preferences }

    await user.save()

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      user: await User.findById(user._id).select('-password')
    })
  } catch (error) {
    console.error('Update preferences error:', error)
    res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
})

module.exports = router