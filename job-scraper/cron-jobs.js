const cron = require('node-cron');
const LinkedInScraper = require('./linkedin-scraper');
const InternshalaAPI = require('./internshala-api');

// Initialize scrapers
const linkedinScraper = new LinkedInScraper(process.env.LINKEDIN_API_KEY);
const internshalaAPI = new InternshalaAPI(process.env.INTERNSHALA_API_KEY);

// Popular skill keywords to search for
const skillKeywords = [
  ['JavaScript', 'React', 'Frontend'],
  ['Python', 'Django', 'Backend'],
  ['Node.js', 'Express', 'API'],
  ['Data Science', 'Machine Learning', 'Python'],
  ['UI/UX', 'Design', 'Figma'],
  ['DevOps', 'AWS', 'Docker'],
  ['Mobile', 'React Native', 'Flutter'],
  ['QA', 'Testing', 'Automation']
];

const locations = ['Remote', 'San Francisco', 'New York', 'Austin', 'Seattle'];
const jobTypes = ['Full-time', 'Internship', 'Contract'];

// Run every 6 hours
cron.schedule('0 */6 * * *', async () => {
  console.log('Starting job scraping cron job...');
  
  try {
    let totalJobs = 0;

    // Scrape LinkedIn jobs
    for (const keywords of skillKeywords) {
      for (const location of locations) {
        for (const jobType of jobTypes) {
          const jobs = await linkedinScraper.scrapeAndSave(keywords, location, jobType);
          totalJobs += jobs.length;
          
          // Add delay to avoid rate limiting
          await new Promise(resolve => setTimeout(resolve, 2000));
        }
      }
    }

    // Scrape Internshala jobs
    for (const keywords of skillKeywords) {
      const jobs = await internshalaAPI.fetchAndSave(keywords);
      totalJobs += jobs.length;
      
      await new Promise(resolve => setTimeout(resolve, 2000));
    }

    console.log(`Job scraping completed. Total new jobs: ${totalJobs}`);
  } catch (error) {
    console.error('Job scraping error:', error);
  }
});

// Clean up old jobs (run daily at midnight)
cron.schedule('0 0 * * *', async () => {
  console.log('Cleaning up old jobs...');
  
  try {
    const Job = require('../backend/models/Job');
    
    // Remove jobs older than 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const result = await Job.deleteMany({
      createdAt: { $lt: thirtyDaysAgo }
    });
    
    console.log(`Cleaned up ${result.deletedCount} old jobs`);
  } catch (error) {
    console.error('Job cleanup error:', error);
  }
});

console.log('Job scraping cron jobs initialized');

module.exports = { linkedinScraper, internshalaAPI };