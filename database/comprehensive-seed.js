const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

const { updateIndustryData } = require('./industry-data-update');
const { updateCareersData } = require('./careers-data-update');

(async function runComprehensiveSeed() {
  const start = Date.now();
  console.log('=== Comprehensive Seed: START ===');
  try {
    console.log('\n[1/2] Seeding foundational/industry skills...');
    await updateIndustryData();

    console.log('\n[2/2] Seeding and updating careers (alias-aware + fuzzy matching)...');
    await updateCareersData();

    const secs = Math.round((Date.now() - start) / 1000);
    console.log(`\n=== Comprehensive Seed: COMPLETE in ${secs}s ===`);
    process.exit(0);
  } catch (err) {
    console.error('Comprehensive seeding failed:', err);
    process.exit(1);
  }
})();