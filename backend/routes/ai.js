const express = require('express');
const axios = require('axios');
const { aiLimiter } = require('../middleware/rateLimiter');
const { validateAIRequest } = require('../middleware/validation');
const auth = require('../middleware/auth');
const router = express.Router();

// Apply rate limiting and auth to AI routes
router.use(auth);
router.use(aiLimiter);

// Generate AI roadmap
router.post('/generate-roadmap', validateAIRequest, async (req, res) => {
  try {
    const { currentSkills, targetCareer, timeframe } = req.body;
    
    const prompt = `
    Create a detailed learning roadmap for someone who wants to become a ${targetCareer}.
    Current skills: ${currentSkills.join(', ')}
    Target timeframe: ${timeframe || '3 months'}
    
    Provide a structured response with:
    1. Missing skills analysis
    2. Step-by-step learning path (with estimated time for each step)
    3. Recommended resources for each skill
    4. Practice projects
    5. Alternative career paths if this doesn't work out
    
    Format as JSON with clear structure.
    `;
    
    // Using OpenAI API (replace with your preferred AI service)
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS) || 1500
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    
    res.json({
      roadmap: response.data.choices[0].message.content,
      generated_at: new Date()
    });
  } catch (error) {
    console.error('AI API Error:', error.message);
    res.status(500).json({ message: 'Failed to generate roadmap' });
  }
});

// Get skill gap analysis
router.post('/skill-gap', async (req, res) => {
  try {
    const { userSkills, targetCareer } = req.body;
    
    const prompt = `
    Analyze the skill gap for someone wanting to become a ${targetCareer}.
    Current skills: ${userSkills.join(', ')}
    
    Provide:
    1. Skills they already have that are relevant
    2. Critical missing skills (must-have)
    3. Nice-to-have skills
    4. Fastest learning path (prioritized order)
    5. Estimated time to become job-ready
    
    Be specific and practical.
    `;
    
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: parseInt(process.env.OPENAI_MAX_TOKENS) || 1000
    }, {
      headers: {
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    
    res.json({
      analysis: response.data.choices[0].message.content,
      generated_at: new Date()
    });
  } catch (error) {
    console.error('AI API Error:', error.message);
    res.status(500).json({ message: 'Failed to analyze skill gap' });
  }
});

module.exports = router;