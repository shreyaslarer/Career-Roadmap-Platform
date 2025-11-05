const express = require('express');
const auth = require('../middleware/auth');
const jsearchAPI = require('../services/jsearchAPI');
const Career = require('../models/Career');
const User = require('../models/User');

const router = express.Router();

// Apply authentication to all routes
router.use(auth);

/**
 * Search jobs for a specific career
 * POST /api/job-applications/search
 */
router.post('/search', async (req, res) => {
  try {
    console.log('🔍 Job application search request:', req.body);

    const { careerId, location, remoteOnly, experienceLevel } = req.body;

    if (!careerId) {
      return res.status(400).json({
        success: false,
        message: 'Career ID is required'
      });
    }

    // Get career details
    const career = await Career.findById(careerId);
    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career not found'
      });
    }

    // Check if JSearch API is available
    if (!jsearchAPI.isAvailable()) {
      return res.status(503).json({
        success: false,
        message: 'Job search service is currently unavailable',
        fallback: true
      });
    }

    // Search jobs using JSearch API
    const jobResults = await jsearchAPI.searchJobsForCareer({
      careerName: career.careerName,
      location: location || 'United States',
      remoteOnly: remoteOnly || false,
      experienceLevel: experienceLevel || career.experienceLevel
    });

    if (!jobResults.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to search jobs',
        error: jobResults.error
      });
    }

    console.log(`✅ Found ${jobResults.data.length} jobs for ${career.careerName}`);

    res.json({
      success: true,
      jobs: jobResults.data,
      total: jobResults.total,
      career: {
        id: career._id,
        name: career.careerName,
        experienceLevel: career.experienceLevel
      },
      searchParams: jobResults.searchParams,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Job search error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
});

/**
 * Get job details by ID
 * GET /api/job-applications/job/:jobId
 */
router.get('/job/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;

    console.log('📋 Fetching job details for:', jobId);

    if (!jsearchAPI.isAvailable()) {
      return res.status(503).json({
        success: false,
        message: 'Job search service is currently unavailable'
      });
    }

    const jobDetails = await jsearchAPI.getJobDetails(jobId);

    if (!jobDetails.success) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
        error: jobDetails.error
      });
    }

    res.json({
      success: true,
      job: jobDetails.data
    });

  } catch (error) {
    console.error('❌ Job details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job details',
      error: error.message
    });
  }
});

/**
 * Check user eligibility for job applications
 * POST /api/job-applications/check-eligibility
 */
router.post('/check-eligibility', async (req, res) => {
  try {
    const { careerId } = req.body;
    const userId = req.user.id;

    console.log('🎯 Checking job application eligibility:', { userId, careerId });

    // Get user with skills
    const user = await User.findById(userId).populate('skills.skillId');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get career with required skills
    const career = await Career.findById(careerId).populate('requiredSkills.skillId');
    if (!career) {
      return res.status(404).json({
        success: false,
        message: 'Career not found'
      });
    }

    // Calculate skill match
    const userSkillIds = user.skills.map(s => s.skillId._id.toString());
    const requiredSkillIds = career.requiredSkills.map(s => s.skillId._id.toString());
    
    const matchedSkills = requiredSkillIds.filter(skillId => 
      userSkillIds.includes(skillId)
    );

    const matchPercentage = requiredSkillIds.length > 0 
      ? Math.round((matchedSkills.length / requiredSkillIds.length) * 100)
      : 0;

    const isEligible = matchPercentage >= 80; // 80% or higher for job applications

    console.log(`📊 Eligibility check: ${matchPercentage}% match, eligible: ${isEligible}`);

    res.json({
      success: true,
      eligible: isEligible,
      matchPercentage,
      requiredMatch: 80,
      skillsAnalysis: {
        totalRequired: requiredSkillIds.length,
        matched: matchedSkills.length,
        missing: requiredSkillIds.length - matchedSkills.length
      },
      career: {
        id: career._id,
        name: career.careerName,
        experienceLevel: career.experienceLevel
      }
    });

  } catch (error) {
    console.error('❌ Eligibility check error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check eligibility',
      error: error.message
    });
  }
});

/**
 * Save job application (for tracking purposes)
 * POST /api/job-applications/apply
 */
router.post('/apply', async (req, res) => {
  try {
    const { jobId, jobTitle, company, applyLink, careerId } = req.body;
    const userId = req.user.id;

    console.log('📝 Recording job application:', { userId, jobId, jobTitle, company });

    // Here you could save the application to a JobApplication model
    // For now, we'll just return success and log the application

    const applicationData = {
      userId,
      jobId,
      jobTitle,
      company,
      applyLink,
      careerId,
      appliedAt: new Date(),
      status: 'applied'
    };

    // TODO: Save to JobApplication model when implemented
    console.log('💾 Job application recorded:', applicationData);

    res.json({
      success: true,
      message: 'Job application recorded successfully',
      application: applicationData,
      redirectUrl: applyLink
    });

  } catch (error) {
    console.error('❌ Job application error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to record job application',
      error: error.message
    });
  }
});

/**
 * Get user's job application history
 * GET /api/job-applications/history
 */
router.get('/history', async (req, res) => {
  try {
    const userId = req.user.id;

    console.log('📋 Fetching job application history for user:', userId);

    // TODO: Implement when JobApplication model is created
    // For now, return empty array
    
    res.json({
      success: true,
      applications: [],
      total: 0,
      message: 'Job application history feature coming soon'
    });

  } catch (error) {
    console.error('❌ Application history error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch application history',
      error: error.message
    });
  }
});

module.exports = router;