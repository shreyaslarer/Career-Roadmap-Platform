const axios = require('axios');

class JSearchService {
  constructor() {
    this.apiKey = process.env.JSEARCH_API_KEY;
    this.apiHost = process.env.JSEARCH_API_HOST || 'jsearch.p.rapidapi.com';
    this.baseURL = `https://${this.apiHost}`;
    
    if (!this.apiKey) {
      console.warn('⚠️ JSearch API key not configured');
    } else {
      console.log('✅ JSearch API service initialized');
    }

    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'X-RapidAPI-Key': this.apiKey,
        'X-RapidAPI-Host': this.apiHost,
        'Content-Type': 'application/json'
      },
      timeout: 15000
    });
  }

  /**
   * Search for jobs based on query and filters
   * @param {Object} params - Search parameters
   * @param {string} params.query - Job title or keywords
   * @param {string} params.page - Page number (default: 1)
   * @param {number} params.num_pages - Number of pages (default: 1)
   * @param {string} params.country - Country code (default: 'US')
   * @param {string} params.employment_types - Employment types (FULLTIME, PARTTIME, CONTRACTOR, INTERN)
   * @param {string} params.job_requirements - Job requirements (under_3_years_experience, more_than_3_years_experience, no_experience, no_degree)
   * @param {boolean} params.remote_jobs_only - Remote jobs only (default: false)
   * @param {string} params.date_posted - Date posted filter (all, today, 3days, week, month)
   * @returns {Promise<Object>} Job search results
   */
  async searchJobs(params = {}) {
    try {
      console.log('🔍 Searching jobs with JSearch API:', params);

      const searchParams = {
        query: params.query || 'software developer',
        page: params.page || '1',
        num_pages: params.num_pages || '1',
        country: params.country || 'US',
        ...params
      };

      const response = await this.client.get('/search', {
        params: searchParams
      });

      console.log(`✅ JSearch API returned ${response.data?.data?.length || 0} jobs`);

      return {
        success: true,
        data: response.data?.data || [],
        parameters: response.data?.parameters || {},
        total: response.data?.data?.length || 0
      };

    } catch (error) {
      console.error('❌ JSearch API error:', error.message);
      
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
      }

      return {
        success: false,
        error: error.message,
        data: []
      };
    }
  }

  /**
   * Get job details by job ID
   * @param {string} jobId - Job ID from JSearch
   * @returns {Promise<Object>} Job details
   */
  async getJobDetails(jobId) {
    try {
      console.log('📋 Fetching job details for ID:', jobId);

      const response = await this.client.get('/job-details', {
        params: { job_id: jobId }
      });

      console.log('✅ Job details retrieved successfully');

      return {
        success: true,
        data: response.data?.data?.[0] || null
      };

    } catch (error) {
      console.error('❌ JSearch job details error:', error.message);
      
      return {
        success: false,
        error: error.message,
        data: null
      };
    }
  }

  /**
   * Search jobs for a specific career with user's location preference
   * @param {Object} params - Career-specific search parameters
   * @param {string} params.careerName - Career name to search for
   * @param {string} params.location - User's preferred location
   * @param {boolean} params.remoteOnly - Remote jobs only
   * @param {string} params.experienceLevel - Experience level filter
   * @returns {Promise<Object>} Filtered job results
   */
  async searchJobsForCareer(params = {}) {
    try {
      const { careerName, location, remoteOnly, experienceLevel } = params;
      
      console.log('🎯 Searching career-specific jobs:', { careerName, location, remoteOnly });

      // Build search query
      let query = careerName;
      if (location && !remoteOnly) {
        query += ` in ${location}`;
      }

      // Map experience level to JSearch requirements
      let jobRequirements = null;
      if (experienceLevel) {
        switch (experienceLevel.toLowerCase()) {
          case 'entry level':
          case 'junior':
            jobRequirements = 'under_3_years_experience';
            break;
          case 'mid level':
          case 'intermediate':
            jobRequirements = 'more_than_3_years_experience';
            break;
          case 'senior':
            jobRequirements = 'more_than_3_years_experience';
            break;
        }
      }

      const searchParams = {
        query,
        page: '1',
        num_pages: '1',
        country: 'US',
        employment_types: 'FULLTIME,PARTTIME,CONTRACTOR',
        remote_jobs_only: remoteOnly || false,
        date_posted: 'month'
      };

      if (jobRequirements) {
        searchParams.job_requirements = jobRequirements;
      }

      const result = await this.searchJobs(searchParams);

      // Filter and enhance results
      if (result.success && result.data.length > 0) {
        const enhancedJobs = result.data.map(job => ({
          id: job.job_id,
          title: job.job_title,
          company: job.employer_name,
          location: job.job_city && job.job_state 
            ? `${job.job_city}, ${job.job_state}` 
            : job.job_country,
          description: job.job_description,
          employmentType: job.job_employment_type,
          isRemote: job.job_is_remote,
          salaryMin: job.job_min_salary,
          salaryMax: job.job_max_salary,
          salaryCurrency: job.job_salary_currency,
          applyLink: job.job_apply_link,
          postedDate: job.job_posted_at_datetime_utc,
          expirationDate: job.job_offer_expiration_datetime_utc,
          publisher: job.job_publisher,
          requiredSkills: job.job_required_skills || [],
          benefits: job.job_benefits || [],
          highlights: job.job_highlights || {},
          source: 'JSearch',
          matchScore: this.calculateMatchScore(job, careerName)
        }));

        return {
          success: true,
          data: enhancedJobs,
          total: enhancedJobs.length,
          searchParams
        };
      }

      return result;

    } catch (error) {
      console.error('❌ Career job search error:', error.message);
      return {
        success: false,
        error: error.message,
        data: []
      };
    }
  }

  /**
   * Calculate match score between job and career
   * @param {Object} job - Job data from JSearch
   * @param {string} careerName - Target career name
   * @returns {number} Match score (0-100)
   */
  calculateMatchScore(job, careerName) {
    let score = 0;
    
    // Title match (40 points)
    if (job.job_title && job.job_title.toLowerCase().includes(careerName.toLowerCase())) {
      score += 40;
    } else if (careerName.toLowerCase().includes(job.job_title?.toLowerCase() || '')) {
      score += 30;
    }

    // Company reputation (20 points)
    if (job.employer_name && job.employer_name.length > 0) {
      score += 20;
    }

    // Salary information (20 points)
    if (job.job_min_salary || job.job_max_salary) {
      score += 20;
    }

    // Recent posting (10 points)
    if (job.job_posted_at_datetime_utc) {
      const postedDate = new Date(job.job_posted_at_datetime_utc);
      const daysSincePosted = (Date.now() - postedDate.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSincePosted <= 7) {
        score += 10;
      } else if (daysSincePosted <= 30) {
        score += 5;
      }
    }

    // Benefits (10 points)
    if (job.job_benefits && job.job_benefits.length > 0) {
      score += 10;
    }

    return Math.min(score, 100);
  }

  /**
   * Check if JSearch API is available
   * @returns {boolean} API availability status
   */
  isAvailable() {
    return !!this.apiKey;
  }
}

module.exports = new JSearchService();