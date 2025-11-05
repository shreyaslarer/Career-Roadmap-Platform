const express = require('express');
const Roadmap = require('../models/Roadmap');
const Career = require('../models/Career');
const Skill = require('../models/Skill');
const auth = require('../middleware/auth');

// Try to import geminiAI with error handling
let geminiAI;
try {
  geminiAI = require('../services/geminiAI');
  console.log('✅ Gemini AI service loaded successfully');
} catch (error) {
  console.error('❌ Failed to load Gemini AI service:', error.message);
  geminiAI = null;
}

const router = express.Router();

// Apply authentication middleware to protected routes
const requireAuth = (req, res, next) => {
  // Skip auth for debug and test endpoints
  if (req.path === '/debug' || req.path.startsWith('/test-')) {
    return next();
  }
  return auth(req, res, next);
};

// Route logging middleware for debugging
router.use((req, res, next) => {
  console.log(`🛣️ Roadmap Route: ${req.method} ${req.path} - Original URL: ${req.originalUrl}`);
  next();
});

// Debug endpoint to test route accessibility (must be before /:id route)
router.get('/debug', (req, res) => {
  res.json({ 
    message: 'Roadmaps route is working!', 
    timestamp: new Date().toISOString(),
    availableEndpoints: [
      'GET /api/roadmaps/debug',
      'GET /api/roadmaps/test-ai', 
      'POST /api/roadmaps/generate',
      'GET /api/roadmaps/career/:careerName',
      'GET /api/roadmaps/:id'
    ]
  });
});

// Get user's roadmaps - SPECIFIC ROUTE (must be before /:id route)
router.get('/my-roadmaps', requireAuth, async (req, res) => {
  try {
    console.log('🎯 MY-ROADMAPS ROUTE SUCCESSFULLY HIT! User:', req.user?.id);
    
    if (!req.user?.id) {
      return res.status(401).json({ message: 'User not authenticated' });
    }
    
    const roadmaps = await Roadmap.find({ userId: req.user.id })
      .populate('careerId', 'careerName description')
      .sort({ createdAt: -1 })
      .limit(20);
    
    console.log(`✅ Found ${roadmaps.length} roadmaps for user`);
    
    const formattedRoadmaps = roadmaps.map(roadmap => ({
      id: roadmap._id,
      careerName: roadmap.careerName,
      career: roadmap.careerId,
      totalEstimatedTime: roadmap.totalEstimatedTime,
      status: roadmap.status,
      completionPercentage: roadmap.completionPercentage,
      skillGap: roadmap.skillGap,
      stepsCount: roadmap.roadmapSteps.length,
      milestonesCount: roadmap.milestones.length,
      createdAt: roadmap.createdAt,
      lastUpdated: roadmap.lastUpdated
    }));
    
    res.json({
      roadmaps: formattedRoadmaps,
      total: roadmaps.length
    });
  } catch (error) {
    console.error('Error fetching user roadmaps:', error);
    res.status(500).json({ 
      message: 'Failed to fetch roadmaps',
      error: error.message 
    });
  }
});

// Get roadmap by career
router.get('/career/:careerName', async (req, res) => {
  try {
    const roadmaps = await Roadmap.find({ 
      careerName: { $regex: req.params.careerName, $options: 'i' }
    }).populate('steps.skillsToLearn prerequisites');
    
    res.json(roadmaps);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Test data flow with sample data
router.post('/test-generate', async (req, res) => {
  try {
    console.log('🧪 Testing roadmap generation with sample data');
    
    const testData = {
      careerId: '507f1f77bcf86cd799439011', // This will fail career lookup, but that's OK for testing
      userSkills: [
        { skillName: 'HTML', proficiency: 'Intermediate' },
        { skillName: 'CSS', proficiency: 'Beginner' }
      ],
      missingSkills: [
        { skillId: '507f1f77bcf86cd799439012', skillName: 'JavaScript', importance: 'Essential' },
        { skillId: '507f1f77bcf86cd799439013', skillName: 'React', importance: 'Important' }
      ],
      matchPercentage: 60
    };

    // Test just the AI generation part
    if (geminiAI) {
      const aiRoadmap = await geminiAI.generateRoadmap(
        testData.userSkills,
        testData.missingSkills,
        'Web Developer',
        testData.matchPercentage
      );
      
      res.json({ 
        success: true, 
        message: 'AI generation test successful',
        roadmap: aiRoadmap 
      });
    } else {
      res.json({ 
        success: false, 
        message: 'Gemini AI not available, but endpoint is working' 
      });
    }
  } catch (error) {
    console.error('Test generation error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message,
      stack: error.stack 
    });
  }
});

// Test Gemini AI connection
router.get('/test-ai', async (req, res) => {
  try {
    console.log('Testing Gemini AI connection...');
    
    if (!geminiAI) {
      return res.status(500).json({ 
        success: false, 
        error: 'Gemini AI service not available. Please install @google/generative-ai package.' 
      });
    }
    
    const testSkills = [{ skillName: 'JavaScript', importance: 'Essential' }];
    const result = await geminiAI.generateRoadmap([], testSkills, 'Web Developer', 50);
    res.json({ success: true, result });
  } catch (error) {
    console.error('Gemini AI test error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Generate AI roadmap for career skill gap
router.post('/generate', requireAuth, async (req, res) => {
  console.log('🚀 Roadmap generation endpoint hit!');
  console.log('Request headers:', req.headers);
  console.log('Request body keys:', Object.keys(req.body));
  console.log('Request body size:', JSON.stringify(req.body).length, 'characters');
  
  // Log each field separately to avoid truncation
  console.log('careerId:', req.body.careerId);
  console.log('matchPercentage:', req.body.matchPercentage);
  console.log('userSkills count:', req.body.userSkills?.length);
  console.log('missingSkills count:', req.body.missingSkills?.length);
  
  if (req.body.userSkills) {
    console.log('userSkills sample:', req.body.userSkills.slice(0, 2));
  }
  if (req.body.missingSkills) {
    console.log('missingSkills sample:', req.body.missingSkills.slice(0, 2));
  }
  
  try {
    const { careerId, userSkills, missingSkills, matchPercentage } = req.body;

    // COMPREHENSIVE DUPLICATE PREVENTION
    console.log('🔍 Implementing comprehensive duplicate prevention...');
    
    // Step 1: Check for any existing roadmap for this user-career combination
    const existingRoadmap = await Roadmap.findOne({
      userId: req.user.id,
      careerId: careerId
    }).sort({ createdAt: -1 }); // Get the most recent one

    // Step 2: If roadmap exists and is recent (within 10 minutes), return it
    if (existingRoadmap) {
      const timeDiff = Date.now() - existingRoadmap.createdAt.getTime();
      const tenMinutes = 10 * 60 * 1000;
      
      if (timeDiff < tenMinutes) {
        console.log('⚠️ Recent roadmap found (within 10 minutes), returning existing to prevent duplicates');
        console.log('📅 Existing roadmap created:', existingRoadmap.createdAt);
        console.log('⏰ Time difference:', Math.round(timeDiff / 1000), 'seconds');
        
        const response = {
          roadmap: {
            introduction: existingRoadmap.introduction,
            totalEstimatedTime: existingRoadmap.totalEstimatedTime,
            roadmapSteps: existingRoadmap.roadmapSteps,
            milestones: existingRoadmap.milestones,
            successTips: existingRoadmap.successTips
          },
          roadmapId: existingRoadmap._id,
          career: {
            id: existingRoadmap.careerId,
            name: existingRoadmap.careerName
          },
          skillGap: existingRoadmap.skillGap,
          message: 'Returning existing recent roadmap to prevent duplicates',
          isExisting: true
        };
        return res.json(response);
      } else {
        console.log('📋 Existing roadmap found but older than 10 minutes, will create new one');
        console.log('📅 Existing roadmap created:', existingRoadmap.createdAt);
        console.log('⏰ Time difference:', Math.round(timeDiff / (60 * 1000)), 'minutes');
      }
    }

    // Step 3: Create a generation lock to prevent concurrent requests
    const generationLockKey = `roadmap_generation_${req.user.id}_${careerId}`;
    
    // Simple in-memory lock (for production, use Redis)
    if (!global.generationLocks) {
      global.generationLocks = new Map();
    }
    
    if (global.generationLocks.has(generationLockKey)) {
      console.log('🔒 Generation already in progress for this user-career combination');
      return res.status(429).json({
        message: 'Roadmap generation already in progress. Please wait.',
        error: 'GENERATION_IN_PROGRESS'
      });
    }
    
    // Set the lock
    global.generationLocks.set(generationLockKey, Date.now());
    console.log('🔒 Generation lock acquired for:', generationLockKey);
    
    // Clean up lock after 2 minutes (safety measure)
    setTimeout(() => {
      global.generationLocks.delete(generationLockKey);
      console.log('🔓 Generation lock auto-released for:', generationLockKey);
    }, 2 * 60 * 1000);

    // Validate required fields
    if (!careerId) {
      console.log('❌ Missing careerId');
      return res.status(400).json({ 
        message: 'Career ID is required',
        received: { careerId, hasUserSkills: !!userSkills, hasMissingSkills: !!missingSkills }
      });
    }
    
    if (!missingSkills || !Array.isArray(missingSkills)) {
      console.log('❌ Invalid missingSkills:', typeof missingSkills, Array.isArray(missingSkills));
      return res.status(400).json({ 
        message: 'Missing skills array is required',
        received: { missingSkills: typeof missingSkills, isArray: Array.isArray(missingSkills) }
      });
    }

    if (missingSkills.length === 0) {
      console.log('❌ Empty missingSkills array');
      return res.status(400).json({ 
        message: 'At least one missing skill is required for roadmap generation'
      });
    }

    // Get career details
    console.log('🔍 Looking up career:', careerId);
    const career = await Career.findById(careerId);
    if (!career) {
      console.log('❌ Career not found:', careerId);
      return res.status(404).json({ message: 'Career not found', careerId });
    }
    console.log('✅ Career found:', career.careerName);

    // Get detailed skill information for missing skills
    const missingSkillIds = missingSkills.map(s => s.skillId).filter(id => id);
    console.log('🔍 Looking up skills:', missingSkillIds);
    
    if (missingSkillIds.length === 0) {
      console.log('❌ No valid skill IDs found in missingSkills');
      return res.status(400).json({ 
        message: 'No valid skill IDs found in missing skills',
        missingSkills: missingSkills
      });
    }
    
    const detailedMissingSkills = await Skill.find({ 
      _id: { $in: missingSkillIds } 
    });
    
    console.log('✅ Found skills:', detailedMissingSkills.length, 'out of', missingSkillIds.length);
    
    if (detailedMissingSkills.length === 0) {
      console.log('❌ No skills found in database');
      return res.status(404).json({ 
        message: 'No matching skills found in database',
        searchedIds: missingSkillIds
      });
    }

    // Prepare data for AI
    const userSkillsForAI = userSkills || [];
    const missingSkillsForAI = detailedMissingSkills.map(skill => {
      const missingSkill = missingSkills.find(ms => ms.skillId === skill._id.toString());
      return {
        skillName: skill.skillName,
        importance: missingSkill?.importance || 'Important',
        description: skill.description,
        difficulty: skill.difficulty,
        estimatedLearningTime: skill.estimatedLearningTime
      };
    });

    console.log('Generating roadmap for:', {
      career: career.careerName,
      matchPercentage,
      userSkillsCount: userSkillsForAI.length,
      missingSkillsCount: missingSkillsForAI.length,
      missingSkills: missingSkillsForAI.map(s => s.skillName)
    });

    // Generate roadmap using Gemini AI
    let aiRoadmap;
    if (geminiAI) {
      console.log('Using Gemini AI for roadmap generation...');
      aiRoadmap = await geminiAI.generateRoadmap(
        userSkillsForAI,
        missingSkillsForAI,
        career.careerName,
        matchPercentage
      );
    } else {
      console.log('Gemini AI not available, using fallback...');
      // Create a simple fallback roadmap
      aiRoadmap = {
        introduction: `Congratulations on reaching ${matchPercentage}% skill match for ${career.careerName}! Let's create a learning path for the remaining skills.`,
        totalEstimatedTime: `${missingSkillsForAI.length * 2}-${missingSkillsForAI.length * 4} weeks`,
        roadmapSteps: missingSkillsForAI.map((skill, index) => ({
          stepNumber: index + 1,
          skillName: skill.skillName,
          importance: skill.importance,
          learningObjectives: [
            `Master the fundamentals of ${skill.skillName}`,
            `Apply ${skill.skillName} in real-world projects`,
            `Build portfolio projects using ${skill.skillName}`
          ],
          estimatedTime: "2-4 weeks",
          resources: [
            {
              title: `${skill.skillName} Complete Course`,
              type: "Course",
              url: "Coursera/Udemy",
              isFree: false,
              difficulty: "Beginner"
            },
            {
              title: `Free ${skill.skillName} Tutorial`,
              type: "Tutorial",
              url: "YouTube/freeCodeCamp",
              isFree: true,
              difficulty: "Beginner"
            }
          ],
          projects: [
            {
              title: `${skill.skillName} Practice Project`,
              description: `Build a hands-on project to demonstrate ${skill.skillName} skills`,
              difficulty: "Beginner"
            }
          ],
          assessmentMethods: ["Complete projects", "Take quizzes", "Build portfolio"],
          prerequisites: []
        })),
        milestones: [
          {
            week: Math.ceil(missingSkillsForAI.length / 2) * 2,
            title: "Halfway Checkpoint",
            description: "Complete first half of missing skills",
            skillsCompleted: missingSkillsForAI.slice(0, Math.ceil(missingSkillsForAI.length / 2)).map(s => s.skillName)
          }
        ],
        successTips: [
          "Set aside 1-2 hours daily for focused learning",
          "Build projects while learning to reinforce concepts",
          "Join online communities for support and networking",
          "Track your progress and celebrate small wins"
        ]
      };
    }

    console.log('AI Roadmap generated successfully:', {
      hasIntroduction: !!aiRoadmap.introduction,
      stepsCount: aiRoadmap.roadmapSteps?.length || 0,
      milestonesCount: aiRoadmap.milestones?.length || 0
    });

    // Save the generated roadmap to database
    let roadmapId = null;
    try {
      console.log('💾 Attempting to save roadmap to database...');
      console.log('👤 User ID:', req.user?.id);
      console.log('🏢 Career ID:', career._id);
      
      if (!req.user?.id) {
        throw new Error('User ID is required for saving roadmap');
      }
      
      // Professional data normalization function
      const normalizeImportance = (importance) => {
        if (!importance) return 'Important';
        
        // Normalize common variations to match schema enum
        const normalized = importance.toLowerCase().trim();
        if (normalized.includes('essential')) return 'Essential';
        if (normalized.includes('important')) return 'Important';
        if (normalized.includes('nice')) return 'Nice to have';
        
        // Default fallback
        return 'Important';
      };

      // Prepare roadmap data matching the new schema
      const roadmapData = {
        userId: req.user.id,
        careerId: career._id,
        careerName: career.careerName,
        introduction: aiRoadmap.introduction,
        totalEstimatedTime: aiRoadmap.totalEstimatedTime,
        roadmapSteps: aiRoadmap.roadmapSteps.map(step => ({
          stepNumber: step.stepNumber,
          skillName: step.skillName,
          importance: normalizeImportance(step.importance),
          learningObjectives: Array.isArray(step.learningObjectives) ? step.learningObjectives : [],
          estimatedTime: step.estimatedTime || '2-3 weeks',
          resources: Array.isArray(step.resources) ? step.resources.map(resource => ({
            title: resource.title || 'Resource',
            type: resource.type || 'Course',
            url: resource.url || '#',
            isFree: resource.isFree !== undefined ? resource.isFree : true,
            difficulty: resource.difficulty || 'Beginner'
          })) : [],
          projects: Array.isArray(step.projects) ? step.projects.map(project => ({
            title: project.title || 'Practice Project',
            description: project.description || 'Build a project to practice this skill',
            difficulty: project.difficulty || 'Beginner'
          })) : [],
          assessmentMethods: Array.isArray(step.assessmentMethods) ? step.assessmentMethods : [],
          prerequisites: Array.isArray(step.prerequisites) ? step.prerequisites : []
        })),
        milestones: Array.isArray(aiRoadmap.milestones) ? aiRoadmap.milestones.map(milestone => ({
          week: milestone.week || 1,
          title: milestone.title || 'Milestone',
          description: milestone.description || 'Complete this milestone',
          skillsCompleted: Array.isArray(milestone.skillsCompleted) ? milestone.skillsCompleted : []
        })) : [],
        successTips: Array.isArray(aiRoadmap.successTips) ? aiRoadmap.successTips : [],
        skillGap: {
          matchPercentage: matchPercentage,
          totalSkillsRequired: career.requiredSkills?.length || 0,
          skillsLearned: userSkillsForAI.length,
          skillsToLearn: missingSkillsForAI.length
        },
        userSkills: userSkillsForAI.map(skill => ({
          skillId: skill.skillId,
          skillName: skill.skillName,
          proficiency: skill.proficiency
        })),
        missingSkills: missingSkillsForAI.map(skill => ({
          skillId: skill.skillId,
          skillName: skill.skillName,
          importance: normalizeImportance(skill.importance)
        })),
        createdBy: 'AI',
        status: 'Active'
      };

      console.log('📋 Roadmap data prepared for saving:', {
        userId: roadmapData.userId,
        careerId: roadmapData.careerId,
        stepsCount: roadmapData.roadmapSteps.length,
        milestonesCount: roadmapData.milestones.length,
        tipsCount: roadmapData.successTips.length
      });

      // Professional validation logging
      console.log('🔍 Importance values after normalization:');
      roadmapData.roadmapSteps.forEach((step, index) => {
        console.log(`  Step ${index + 1}: ${step.importance}`);
      });
      roadmapData.missingSkills.forEach((skill, index) => {
        console.log(`  Missing Skill ${index + 1}: ${skill.importance}`);
      });

      const roadmap = new Roadmap(roadmapData);
      const savedRoadmap = await roadmap.save();
      roadmapId = savedRoadmap._id;
      
      console.log('✅ Roadmap saved successfully to database with ID:', roadmapId);
    } catch (saveError) {
      console.error('⚠️ Failed to save roadmap to database:', saveError.message);
      console.error('Save error details:', saveError);
      console.log('📤 Continuing without database save...');
      // Continue without saving - the roadmap will still be returned
    }

    // Return the AI-generated roadmap with additional metadata
    const response = {
      roadmap: aiRoadmap,
      career: {
        id: career._id,
        name: career.careerName,
        description: career.description
      },
      skillGap: {
        matchPercentage,
        totalSkillsRequired: career.requiredSkills?.length || 0,
        skillsLearned: userSkillsForAI.length,
        skillsToLearn: missingSkillsForAI.length
      }
    };

    // Add roadmap ID if it was saved successfully
    if (roadmapId) {
      response.roadmapId = roadmapId;
    }

    // Clean up generation lock on success
    if (global.generationLocks) {
      global.generationLocks.delete(generationLockKey);
      console.log('🔓 Generation lock released on success for:', generationLockKey);
    }

    console.log('📤 Sending successful response with roadmap data');
    res.json(response);

  } catch (error) {
    // Clean up generation lock on error
    if (global.generationLocks && generationLockKey) {
      global.generationLocks.delete(generationLockKey);
      console.log('🔓 Generation lock released on error for:', generationLockKey);
    }

    console.error('Roadmap generation error:', error);
    res.status(500).json({ 
      message: 'Failed to generate roadmap',
      error: error.message 
    });
  }
});

// Get specific roadmap by ID (must be after all specific routes)
router.get('/:id', requireAuth, async (req, res) => {
  try {
    console.log('🆔 ID ROUTE HIT! ID:', req.params.id);
    
    // Validate ObjectId format to prevent casting errors
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      console.log('❌ Invalid ObjectId format:', req.params.id);
      return res.status(400).json({ 
        message: 'Invalid roadmap ID format',
        id: req.params.id 
      });
    }
    
    const roadmap = await Roadmap.findOne({ 
      _id: req.params.id, 
      userId: req.user.id 
    }).populate('careerId', 'careerName description');
    
    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }
    
    console.log('✅ Roadmap found and returned');
    
    // Format response to match frontend expectations
    const response = {
      roadmap: {
        introduction: roadmap.introduction,
        totalEstimatedTime: roadmap.totalEstimatedTime,
        roadmapSteps: roadmap.roadmapSteps,
        milestones: roadmap.milestones,
        successTips: roadmap.successTips
      },
      roadmapId: roadmap._id,
      career: {
        id: roadmap.careerId._id,
        name: roadmap.careerId.careerName,
        description: roadmap.careerId.description
      },
      skillGap: roadmap.skillGap,
      status: roadmap.status,
      completionPercentage: roadmap.completionPercentage,
      createdAt: roadmap.createdAt,
      lastUpdated: roadmap.lastUpdated
    };
    
    res.json(response);
  } catch (error) {
    console.error('Error fetching roadmap:', error);
    res.status(500).json({ 
      message: 'Failed to fetch roadmap',
      error: error.message 
    });
  }
});

// Update roadmap progress
router.patch('/:id/progress', requireAuth, async (req, res) => {
  try {
    const { stepNumber, completed } = req.body;
    
    console.log(`📈 Updating progress for roadmap ${req.params.id}, step ${stepNumber}: ${completed}`);
    
    const roadmap = await Roadmap.findOne({ 
      _id: req.params.id, 
      userId: req.user.id 
    });
    
    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }
    
    if (completed) {
      // Add to completed steps if not already there
      const existingStep = roadmap.completedSteps.find(step => step.stepNumber === stepNumber);
      if (!existingStep) {
        roadmap.completedSteps.push({
          stepNumber: stepNumber,
          completedAt: new Date()
        });
      }
    } else {
      // Remove from completed steps
      roadmap.completedSteps = roadmap.completedSteps.filter(step => step.stepNumber !== stepNumber);
    }
    
    roadmap.lastUpdated = new Date();
    await roadmap.save();
    
    console.log('✅ Progress updated successfully');
    
    res.json({
      message: 'Progress updated successfully',
      completionPercentage: roadmap.completionPercentage,
      completedSteps: roadmap.completedSteps.length,
      totalSteps: roadmap.roadmapSteps.length
    });
  } catch (error) {
    console.error('Error updating roadmap progress:', error);
    res.status(500).json({ 
      message: 'Failed to update progress',
      error: error.message 
    });
  }
});

// Delete roadmap
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    console.log('🗑️ Deleting roadmap:', req.params.id);
    
    const roadmap = await Roadmap.findOneAndDelete({ 
      _id: req.params.id, 
      userId: req.user.id 
    });
    
    if (!roadmap) {
      return res.status(404).json({ message: 'Roadmap not found' });
    }
    
    console.log('✅ Roadmap deleted successfully');
    
    res.json({ message: 'Roadmap deleted successfully' });
  } catch (error) {
    console.error('Error deleting roadmap:', error);
    res.status(500).json({ 
      message: 'Failed to delete roadmap',
      error: error.message 
    });
  }
});

// Create new roadmap (manual)
router.post('/', requireAuth, async (req, res) => {
  try {
    const roadmapData = {
      ...req.body,
      userId: req.user.id,
      createdBy: 'Manual'
    };
    
    const roadmap = new Roadmap(roadmapData);
    await roadmap.save();
    
    console.log('✅ Manual roadmap created with ID:', roadmap._id);
    
    res.status(201).json(roadmap);
  } catch (error) {
    console.error('Error creating manual roadmap:', error);
    res.status(500).json({ 
      message: 'Failed to create roadmap',
      error: error.message 
    });
  }
});

module.exports = router;