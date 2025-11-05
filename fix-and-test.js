// Complete fix and test script
const axios = require('axios');

const API_BASE = 'http://localhost:3001/api';

async function fixAndTest() {
  console.log('🔧 Complete Fix and Test for Roadmap Generation\n');

  try {
    // Test 1: Simple endpoint (no database, no AI)
    console.log('1. Testing simple endpoint...');
    try {
      const simpleResponse = await axios.post(`${API_BASE}/roadmaps/test-simple`);
      console.log('✅ Simple test: PASSED');
    } catch (error) {
      console.log('❌ Simple test: FAILED -', error.response?.data?.error || error.message);
    }

    // Test 2: Debug endpoint
    console.log('\n2. Testing debug endpoint...');
    try {
      const debugResponse = await axios.get(`${API_BASE}/roadmaps/debug`);
      console.log('✅ Debug test: PASSED -', debugResponse.data.message);
    } catch (error) {
      console.log('❌ Debug test: FAILED -', error.response?.data?.error || error.message);
    }

    // Test 3: Actual roadmap generation
    console.log('\n3. Testing roadmap generation with fallback...');
    const testData = {
      careerId: "68a1e38046d11415d00d103c",
      userSkills: [
        { skillId: "68a1e38046d11415d00d101a", skillName: "React", proficiency: "Beginner" },
        { skillId: "68a1e38046d11415d00d1021", skillName: "MongoDB", proficiency: "Beginner" }
      ],
      missingSkills: [
        { skillId: "68a1e38046d11415d00d1014", skillName: "JavaScript", importance: "Essential" },
        { skillId: "68a1e38046d11415d00d1026", skillName: "Git", importance: "Essential" }
      ],
      matchPercentage: 67
    };

    try {
      const roadmapResponse = await axios.post(`${API_BASE}/roadmaps/generate`, testData, {
        timeout: 20000
      });

      console.log('✅ Roadmap generation: SUCCESS');
      console.log('📊 Response structure:');
      console.log('- Has roadmap:', !!roadmapResponse.data.roadmap);
      console.log('- Has career info:', !!roadmapResponse.data.career);
      console.log('- Has skill gap:', !!roadmapResponse.data.skillGap);
      console.log('- Steps count:', roadmapResponse.data.roadmap?.roadmapSteps?.length || 0);
      console.log('- Has roadmap ID:', !!roadmapResponse.data.roadmapId);

      // Check if resources are properly formatted
      const firstStep = roadmapResponse.data.roadmap?.roadmapSteps?.[0];
      if (firstStep?.resources) {
        console.log('- Resources format:', Array.isArray(firstStep.resources) ? 'Array ✅' : 'Not Array ❌');
        console.log('- First resource:', firstStep.resources[0]);
      }

    } catch (error) {
      console.log('❌ Roadmap generation: FAILED');
      if (error.response) {
        console.log('Status:', error.response.status);
        console.log('Error:', error.response.data);
      } else {
        console.log('Network error:', error.message);
      }
    }

  } catch (error) {
    console.error('❌ Test suite failed:', error.message);
  }
}

console.log('🚀 Starting comprehensive fix and test...\n');
console.log('📋 Issues being fixed:');
console.log('1. ✅ API key expiration (using fallback)');
console.log('2. ✅ Database schema mismatch (proper resource format)');
console.log('3. ✅ Variable reference error (roadmap._id fixed)');
console.log('4. ✅ Enhanced error handling');
console.log('');

fixAndTest().catch(console.error);