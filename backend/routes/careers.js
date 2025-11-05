const express = require('express');
const Career = require('../models/Career');
const Skill = require('../models/Skill');
const router = express.Router();

// Get career matches based on user skills
router.post('/match', async (req, res) => {
  try {
    const { userSkills } = req.body;

    console.log('Career matching request received:', { userSkills });

    // Normalize incoming user skills to an array with proficiency info
    const normalizedUserSkills = [];
    
    if (Array.isArray(userSkills)) {
      for (const skill of userSkills) {
        if (!skill) continue;
        
        let skillId = null;
        let proficiency = 'Beginner';
        
        if (typeof skill === 'string') {
          skillId = skill;
        } else if (skill.skillId) {
          skillId = skill.skillId._id?.toString() || skill.skillId.toString();
          proficiency = skill.proficiency || 'Beginner';
        } else if (skill._id) {
          skillId = skill._id.toString();
          proficiency = skill.proficiency || 'Beginner';
        }
        
        if (skillId) {
          normalizedUserSkills.push({ skillId, proficiency });
        }
      }
    }

    console.log('Normalized user skills:', normalizedUserSkills);

    if (normalizedUserSkills.length === 0) {
      return res.json([]);
    }

    const userSkillIds = normalizedUserSkills.map(s => s.skillId);
    const careers = await Career.find().populate('requiredSkills.skillId');

    console.log(`Found ${careers.length} careers to match against`);

    const careerMatches = careers.map(career => {
      if (!career.requiredSkills || career.requiredSkills.length === 0) {
        return null;
      }

      // Calculate weighted match score
      let totalWeight = 0;
      let matchedWeight = 0;
      let matchedSkillsCount = 0;
      const matchedSkillDetails = [];
      const missingSkills = [];

      career.requiredSkills.forEach(requiredSkill => {
        if (!requiredSkill.skillId) return;
        
        const requiredSkillId = requiredSkill.skillId._id?.toString();
        if (!requiredSkillId) return;

        // Assign weights based on importance
        let weight = 1;
        switch (requiredSkill.importance) {
          case 'Essential':
            weight = 3;
            break;
          case 'Important':
            weight = 2;
            break;
          case 'Nice-to-have':
            weight = 1;
            break;
          default:
            weight = 2;
        }

        totalWeight += weight;

        // Check if user has this skill
        const userSkill = normalizedUserSkills.find(us => us.skillId === requiredSkillId);
        
        if (userSkill) {
          matchedSkillsCount++;
          
          // Apply proficiency multiplier
          let proficiencyMultiplier = 1;
          switch (userSkill.proficiency) {
            case 'Advanced':
              proficiencyMultiplier = 1.0;
              break;
            case 'Intermediate':
              proficiencyMultiplier = 0.8;
              break;
            case 'Beginner':
              proficiencyMultiplier = 0.6;
              break;
            default:
              proficiencyMultiplier = 0.6;
          }

          const skillScore = weight * proficiencyMultiplier;
          matchedWeight += skillScore;
          
          matchedSkillDetails.push({
            skill: requiredSkill.skillId,
            importance: requiredSkill.importance,
            proficiency: userSkill.proficiency,
            weight,
            score: skillScore
          });
        } else {
          missingSkills.push({
            skill: requiredSkill.skillId,
            importance: requiredSkill.importance,
            weight
          });
        }
      });

      // Calculate match percentage based on weighted score
      const matchPercentage = totalWeight > 0 ? (matchedWeight / totalWeight) * 100 : 0;

      // Only include careers with meaningful matches
      if (matchedSkillsCount === 0 || matchPercentage < 10) {
        return null;
      }
      
      // Determine readiness status with more nuanced thresholds
      let status = 'Needs Work';
      let statusColor = 'red';
      
      if (matchPercentage >= 75) {
        status = 'Ready';
        statusColor = 'green';
      } else if (matchPercentage >= 55) {
        status = 'Almost Ready';
        statusColor = 'yellow';
      } else if (matchPercentage >= 35) {
        status = 'Getting There';
        statusColor = 'blue';
      } else if (matchPercentage >= 15) {
        status = 'Needs Work';
        statusColor = 'orange';
      } else {
        status = 'Not Ready';
        statusColor = 'red';
      }

      // Calculate experience level compatibility
      const experienceLevels = ['Entry Level', 'Mid Level', 'Senior Level', 'Executive'];
      const careerLevelIndex = experienceLevels.indexOf(career.experienceLevel);
      const hasAdvancedSkills = matchedSkillDetails.some(s => s.proficiency === 'Advanced');
      const hasIntermediateSkills = matchedSkillDetails.some(s => s.proficiency === 'Intermediate');
      
      let experienceCompatibility = 'Good';
      if (careerLevelIndex >= 2 && !hasAdvancedSkills && !hasIntermediateSkills) {
        experienceCompatibility = 'May need more experience';
      } else if (careerLevelIndex === 0 && hasAdvancedSkills) {
        experienceCompatibility = 'Overqualified';
      }

      return {
        career,
        matchPercentage: Math.round(matchPercentage),
        matchedSkills: matchedSkillsCount,
        totalRequired: career.requiredSkills.length,
        matchedSkillDetails,
        missingSkills,
        status,
        statusColor,
        experienceCompatibility,
        weightedScore: matchedWeight,
        totalWeight,
        // Additional helpful information
        salaryRange: career.avgSalary ? `$${career.avgSalary.min?.toLocaleString()}-$${career.avgSalary.max?.toLocaleString()}` : null,
        jobGrowth: career.jobGrowth,
        workEnvironment: career.workEnvironment,
        industries: career.industries
      };
    })
    .filter(item => item !== null)
    .sort((a, b) => {
      // Primary sort: match percentage
      if (b.matchPercentage !== a.matchPercentage) {
        return b.matchPercentage - a.matchPercentage;
      }
      // Secondary sort: number of matched skills
      if (b.matchedSkills !== a.matchedSkills) {
        return b.matchedSkills - a.matchedSkills;
      }
      // Tertiary sort: market demand
      const demandOrder = { 'Very High': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
      return (demandOrder[b.career.marketDemand] || 0) - (demandOrder[a.career.marketDemand] || 0);
    });

    console.log(`Returning ${careerMatches.length} career matches`);
    
    // Log top 3 matches for debugging
    careerMatches.slice(0, 3).forEach((match, index) => {
      console.log(`Match ${index + 1}: ${match.career.careerName} - ${match.matchPercentage}% (${match.matchedSkills}/${match.totalRequired} skills)`);
    });

    res.json(careerMatches);
  } catch (error) {
    console.error('Career matching error:', error);
    res.status(500).json({ message: error.message });
  }
});

// Get all careers
router.get('/', async (req, res) => {
  try {
    const { search, experienceLevel, marketDemand, industry, page = 1, limit = 100 } = req.query;

    const filter = {};

    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { careerName: regex },
        { description: regex },
        { tags: regex }
      ];
    }

    if (experienceLevel) filter.experienceLevel = experienceLevel;
    if (marketDemand) filter.marketDemand = marketDemand;
    if (industry) filter.industries = { $regex: industry, $options: 'i' };

    const careers = await Career.find(filter)
      .populate('requiredSkills.skillId')
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit))
      .sort({ marketDemand: -1, careerName: 1 });

    res.json(careers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get career by ID
router.get('/:id', async (req, res) => {
  try {
    // Validate ObjectId format to prevent casting errors
    const mongoose = require('mongoose');
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Career not found' });
    }

    const career = await Career.findById(req.params.id).populate('requiredSkills.skillId');
    if (!career) {
      return res.status(404).json({ message: 'Career not found' });
    }
    res.json(career);
  } catch (error) {
    // Log error for debugging but return user-friendly message
    console.error('Career lookup error:', error);
    res.status(404).json({ message: 'Career not found' });
  }
});

module.exports = router;