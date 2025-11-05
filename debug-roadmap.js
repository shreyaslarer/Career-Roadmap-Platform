// Debug script to test roadmap generation
const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function debugRoadmapGeneration() {
  console.log('🔍 Debugging Roadmap Generation\n');

  // Test with realistic data that matches your frontend
  const testData = {
    careerId: "68a1e38046d11415d00d101a", // Use actual career ID from your database
    userSkills: [
      { skillId: "68a1e38046d11415d00d101a", skillName: "React", proficiency: "Beginner" },
      { skillId: "68a1e38046d11415d00d1021", skillName: "MongoDB", proficiency: "Beginner" },
      { skillId: "68a1e38046d11415d00d101d", skillName: "Node.js", proficiency: "Beginner" },
      { skillId: "68aaa6efc53575f5d8934f1f", skillName: "Express.js", proficiency: "Beginner" },
      { skillId: "68a1e38046d11415d00d1017", skillName: "Python", proficiency: "Beginner" },
      { skillId: "68a1e38046d11415d00d101f", skillName: "SQL", proficiency: "Beginner" }
    ],
    missingSkills: [
      { skillId: "68a1e38046d11415d00d1022", skillName: "JavaScript", importance: "Essential" },
      { skillId: "68a1e38046d11415d00d1023", skillName: "TypeScript", importance: "Important" },
      { skillId: "68a1e38046d11415d00d1024", skillName: "Docker", importance: "Nice-to-have" }
    ],
    matchPercentage: 67
  };

  console.log('📤 Sending request with data:');
  console.log('- Career ID:', testData.careerId);
  console.log('- User Skills:', testData.userSkills.length, 'skills');
  console.log('- Missing Skills:', testData.missingSkills.length, 'skills');
  console.log('- Match Percentage:', testData.matchPercentage + '%');
  console.log('');

  try {
    console.log('🚀 Making API call...');
    const response = await axios.post(`${API_BASE}/roadmaps/generate`, testData, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 30000 // 30 second timeout
    });

    console.log('✅ Success! Response status:', response.status);
    console.log('📊 Response data structure:');
    console.log('- Has roadmap:', !!response.data.roadmap);
    console.log('- Has introduction:', !!response.data.roadmap?.introduction);
    console.log('- Roadmap steps:', response.data.roadmap?.roadmapSteps?.length || 0);
    console.log('- Milestones:', response.data.roadmap?.milestones?.length || 0);
    console.log('- Success tips:', response.data.roadmap?.successTips?.length || 0);
    
    if (response.data.roadmap?.roadmapSteps?.length > 0) {
      console.log('📚 First roadmap step:');
      console.log('- Skill:', response.data.roadmap.roadmapSteps[0].skillName);
      console.log('- Time:', response.data.roadmap.roadmapSteps[0].estimatedTime);
      console.log('- Resources:', response.data.roadmap.roadmapSteps[0].resources?.length || 0);
    }

  } catch (error) {
    console.error('❌ Error occurred:');
    
    if (error.response) {
      console.error('- Status:', error.response.status);
      console.error('- Message:', error.response.data?.message || 'No message');
      console.error('- Full response:', JSON.stringify(error.response.data, null, 2));
    } else if (error.request) {
      console.error('- No response received');
      console.error('- Request timeout or connection refused');
    } else {
      console.error('- Error:', error.message);
    }
  }
}

// Run the debug
debugRoadmapGeneration().catch(console.error);