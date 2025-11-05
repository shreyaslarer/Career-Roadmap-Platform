const mongoose = require('mongoose');
require('dotenv').config({ path: '../backend/.env' });

const Job = require('../backend/models/Job');

async function cleanupJobs() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Remove all existing jobs to ensure clean slate
    const result = await Job.deleteMany({});
    console.log(`Deleted ${result.deletedCount} jobs from database`);

    console.log('Database cleanup completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error during cleanup:', error);
    process.exit(1);
  }
}

cleanupJobs();
