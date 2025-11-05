const express = require('express');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .populate('skills.skillId')
      .populate('completedRoadmaps.roadmapId');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user skills
router.put('/skills', auth, async (req, res) => {
  try {
    const { skills } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      { skills },
      { new: true }
    ).populate('skills.skillId');
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update user preferences
router.put('/preferences', auth, async (req, res) => {
  try {
    const { interests, preferredJobType } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.userId,
      { interests, preferredJobType },
      { new: true }
    );
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update roadmap progress
router.put('/roadmap-progress', auth, async (req, res) => {
  try {
    const { roadmapId, progress, completedSteps } = req.body;
    
    const user = await User.findById(req.userId);
    
    const existingRoadmap = user.completedRoadmaps.find(
      r => r.roadmapId.toString() === roadmapId
    );
    
    if (existingRoadmap) {
      existingRoadmap.progress = progress;
      existingRoadmap.completedSteps = completedSteps;
    } else {
      user.completedRoadmaps.push({
        roadmapId,
        progress,
        completedSteps
      });
    }
    
    await user.save();
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;