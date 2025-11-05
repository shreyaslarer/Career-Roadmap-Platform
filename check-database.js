// Script to check if roadmaps are being saved in MongoDB
const mongoose = require('mongoose');

// Connect to MongoDB
const MONGODB_URI = 'mongodb://localhost:27017/skill-career-mapper';

async function checkDatabase() {
  try {
    console.log('🔍 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Check if Roadmap collection exists and has data
    const collections = await mongoose.connection.db.listCollections().toArray();
    const roadmapCollection = collections.find(col => col.name === 'roadmaps');
    
    if (roadmapCollection) {
      console.log('✅ Roadmaps collection exists');
      
      // Count documents
      const count = await mongoose.connection.db.collection('roadmaps').countDocuments();
      console.log(`📊 Total roadmaps in database: ${count}`);
      
      if (count > 0) {
        // Get the latest roadmap
        const latestRoadmap = await mongoose.connection.db.collection('roadmaps')
          .findOne({}, { sort: { createdAt: -1 } });
        
        console.log('\n📋 Latest roadmap:');
        console.log('- ID:', latestRoadmap._id);
        console.log('- Career:', latestRoadmap.careerName);
        console.log('- User ID:', latestRoadmap.userId);
        console.log('- Steps:', latestRoadmap.roadmapSteps?.length || 0);
        console.log('- Created:', latestRoadmap.createdAt || latestRoadmap.generatedAt);
        console.log('- Status:', latestRoadmap.status);
        
        console.log('\n🎉 SUCCESS: Roadmaps are being saved to the database!');
      } else {
        console.log('\n⚠️ No roadmaps found in database');
        console.log('💡 Try generating a roadmap through the UI to test saving');
      }
    } else {
      console.log('❌ Roadmaps collection does not exist');
      console.log('💡 This means no roadmaps have been saved yet');
    }

    // Check other collections for context
    console.log('\n📊 Database Overview:');
    for (const collection of collections) {
      const count = await mongoose.connection.db.collection(collection.name).countDocuments();
      console.log(`- ${collection.name}: ${count} documents`);
    }

  } catch (error) {
    console.error('❌ Database check failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

console.log('🗄️ MongoDB Roadmap Database Check');
console.log('=================================');
checkDatabase().catch(console.error);