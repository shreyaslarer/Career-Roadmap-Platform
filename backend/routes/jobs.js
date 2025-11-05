const express = require('express');
const Job = require('../models/Job');
const axios = require('axios');
const jsearchAPI = require('../services/jsearchAPI');
const auth = require('../middleware/auth');
const router = express.Router();

// Helper to canonicalize URLs for deduplication
function normalizeLink(url) {
  if (!url) return '';
  try {
    const str = String(url).trim();
    const noHash = str.split('#')[0];
    const noQuery = noHash.split('?')[0];
    const withoutProto = noQuery.replace(/^https?:\/\//i, '');
    const withoutWww = withoutProto.replace(/^www\./i, '');
    const lower = withoutWww.toLowerCase();
    return lower.replace(/\/+$/, '');
  } catch (e) {
    return String(url).toLowerCase();
  }
}

// Get jobs based on user skills
router.post('/match', async (req, res) => {
  try {
    const { userSkills, jobType, location } = req.body;
    
    // Normalize user skills to a unique, lowercased list of strings
    const normalizedUserSkillsLower = Array.isArray(userSkills)
      ? [...new Set(userSkills.filter(Boolean).map(s => s.toString().toLowerCase()))]
      : [];
    
    let query = { isActive: true };
    
    if (jobType) {
      query.jobType = jobType;
    }
    
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }
    
    const jobs = await Job.find(query);
    
    // Calculate match score for each job
    const jobMatches = jobs
      .map(job => {
        const requiredSkills = (job.requiredSkills || []).map(skill => skill.toString().toLowerCase());
        
        const matchedSkills = requiredSkills.filter(skill => 
          normalizedUserSkillsLower.some(userSkill => userSkill.includes(skill) || skill.includes(userSkill))
        );
        
        const matchScore = requiredSkills.length > 0 
          ? (matchedSkills.length / requiredSkills.length) * 100 
          : 0;
        
        return {
          ...job.toObject(),
          matchScore: Math.round(matchScore),
          matchedSkills
        };
      })
      // Only include jobs with at least one matched skill
      .filter(j => (j.matchedSkills?.length || 0) > 0)
      // Sort by match score
      .sort((a, b) => b.matchScore - a.matchScore);
    
    res.json(jobMatches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Fetch jobs from Findwork API and store in the database
router.post('/fetch/findwork', async (req, res) => {
  try {
    const {
      keywords = '',
      location = '',
      remote,
      jobType = '', // 'Full-time' | 'Part-time' | 'Contract' | 'Internship' | 'Freelance'
      page = 1,
      apiKey,
      save = true
    } = req.body || {};

    const authKey = apiKey || process.env.FINDWORK_API_KEY;
    if (!authKey) {
      return res.status(400).json({ message: 'FINDWORK_API_KEY is not configured' });
    }

    const params = {};
    if (keywords) params.search = Array.isArray(keywords) ? keywords.join(' ') : String(keywords).trim();

    // Remote + location handling: avoid sending location when remote is true and location is "Remote"
    const locStr = typeof location === 'string' ? location.trim() : '';
    const isRemote = typeof remote === 'boolean' ? remote : undefined;
    if (!(isRemote === true && locStr.toLowerCase() === 'remote') && locStr) {
      params.location = locStr;
    }
    if (typeof isRemote === 'boolean') params.remote = isRemote;

    // Map UI jobType to Findwork expected values (only allow known values)
    if (jobType) {
      const key = String(jobType).trim().toLowerCase();
      const allowed = {
        'full-time': 'full-time',
        'part-time': 'part-time',
        'contract': 'contract',
        'internship': 'internship',
        'freelance': 'freelance'
      };
      if (allowed[key]) {
        params.employment_type = allowed[key];
      }
    }

    const pg = Number(page);
    if (Number.isFinite(pg) && pg > 0) params.page = pg;

    const fwResp = await axios.get('https://findwork.dev/api/jobs/', {
      headers: { Authorization: `Token ${authKey}` },
      params
    });

    const results = fwResp?.data?.results || [];
    const next = fwResp?.data?.next || null;
    const previous = fwResp?.data?.previous || null;
    const count = typeof fwResp?.data?.count === 'number' ? fwResp.data.count : null;
    const allowedTypes = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance'];

    // Normalize and dedupe incoming Findwork results for response
    const seen = new Set();
    const normalizedJobs = [];

    for (const r of results) {
      const rawTitle = r.title || r.role || '';
      const rawCompany = r.company_name || r.company || '';
      const title = rawTitle || 'Untitled';
      const company = rawCompany || 'Unknown';
      const rawLink = r.url || r.apply_url || r.source_url || '';
      const applyLink = normalizeLink(rawLink);
      const description = r.description || r.text || '';
      const locationStr = r.location || (r.remote ? 'Remote' : '') || '';
      const postedDate = r.date_posted ? new Date(r.date_posted) : (r.created ? new Date(r.created) : undefined);
      const requiredSkills = Array.isArray(r.keywords) ? r.keywords : (Array.isArray(r.skills) ? r.skills : []);
      const incomingType = r.employment_type || r.type || jobType || 'Full-time';
      const normalizedType = allowedTypes.includes(incomingType) ? incomingType : 'Full-time';

      const normTitle = rawTitle.trim().toLowerCase();
      const normCompany = rawCompany.trim().toLowerCase();
      const day = postedDate ? postedDate.toISOString().slice(0,10) : '';
      const composite = (normTitle && normCompany) ? `${normTitle}|${normCompany}|${day}` : '';
      const key = composite || applyLink || `${normTitle}|${normCompany}`;
      if (seen.has(key)) continue;
      seen.add(key);

      normalizedJobs.push({
        title,
        company,
        location: locationStr,
        jobType: normalizedType,
        description,
        requiredSkills,
        applyLink,
        source: 'Findwork',
        postedDate,
        isActive: true
      });
    }

    // Always return live jobs without persisting to avoid duplicates
    res.json({ jobs: normalizedJobs, next, previous, count });
  } catch (error) {
    res.status(error.response?.status || 500).json({ message: error.message, details: error.response?.data });
  }
});

// Fetch jobs from external APIs (LinkedIn, Internshala)
router.post('/fetch-external', async (req, res) => {
  try {
    const { keywords, location, jobType } = req.body;
    
    // This is a placeholder for external API integration
    // You'll need to implement actual API calls to LinkedIn, Internshala, etc.
    
    const externalJobs = [
      {
        title: `${keywords} Developer`,
        company: 'Tech Corp',
        location: location || 'Remote',
        jobType: jobType || 'Full-time',
        description: `Looking for a skilled ${keywords} developer...`,
        requiredSkills: keywords.split(','),
        applyLink: 'https://example.com/apply',
        source: 'LinkedIn',
        postedDate: new Date()
      }
    ];
    
    // Save to database
    const savedJobs = await Job.insertMany(externalJobs);
    
    res.json({
      message: `Fetched ${savedJobs.length} new jobs`,
      jobs: savedJobs
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all jobs (deduped)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const { jobType, location } = req.query;

    const match = { isActive: true };
    if (jobType) match.jobType = jobType;
    if (location) match.location = { $regex: location, $options: 'i' };

    const pipeline = [
      { $match: match },
      // Normalize fields
      {
        $addFields: {
          _normApply: { $toLower: { $ifNull: ['$applyLink', ''] } },
          _normTitle: { $toLower: { $ifNull: ['$title', ''] } },
          _normCompany: { $toLower: { $ifNull: ['$company', ''] } },
          _postedDay: {
            $cond: [
              { $ifNull: ['$postedDate', false] },
              { $dateToString: { format: '%Y-%m-%d', date: '$postedDate' } },
              ''
            ]
          }
        }
      },
      // Strip hash and query from apply link
      {
        $addFields: {
          _applyNoHash: { $arrayElemAt: [{ $split: ['$_normApply', '#'] }, 0] }
        }
      },
      {
        $addFields: {
          _applyCanon: { $arrayElemAt: [{ $split: ['$_applyNoHash', '?'] }, 0] }
        }
      },
      // Build signature (prefer composite over link)
      {
        $addFields: {
          _signature: {
            $cond: [
              { $and: [ { $ne: ['$_normTitle', ''] }, { $ne: ['$_normCompany', ''] } ] },
              { $concat: ['$_normTitle', '|', '$_normCompany', '|', '$_postedDay'] },
              {
                $cond: [
                  { $ne: ['$_applyCanon', ''] },
                  '$_applyCanon',
                  { $concat: ['$_normTitle', '|', '$_normCompany'] }
                ]
              }
            ]
          }
        }
      },
      // Sort by most recent
      { $sort: { postedDate: -1, createdAt: -1 } },
      // Group by signature and keep first
      {
        $group: {
          _id: '$_signature',
          doc: { $first: '$$ROOT' }
        }
      },
      { $replaceRoot: { newRoot: '$doc' } },
      // Facet for pagination and total count
      {
        $facet: {
          metadata: [ { $count: 'total' } ],
          data: [ { $skip: (page - 1) * limit }, { $limit: limit } ]
        }
      }
    ];

    const agg = await Job.aggregate(pipeline);
    const metadata = agg[0]?.metadata?.[0] || { total: 0 };
    const data = agg[0]?.data || [];
    const total = metadata.total || 0;

    res.json({
      jobs: data,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// JSearch API Integration Routes

/**
 * Fetch jobs from JSearch API
 * POST /api/jobs/fetch/jsearch
 */
router.post('/fetch/jsearch', async (req, res) => {
  try {
    console.log('🔍 JSearch API job fetch request:', req.body);

    const { query, location, remote, jobType, page, experienceLevel } = req.body;

    if (!jsearchAPI.isAvailable()) {
      return res.status(503).json({
        success: false,
        message: 'JSearch API service is currently unavailable',
        jobs: []
      });
    }

    // Map job type to JSearch employment types
    let employmentTypes = 'FULLTIME,PARTTIME,CONTRACTOR';
    if (jobType) {
      switch (jobType.toLowerCase()) {
        case 'full-time':
          employmentTypes = 'FULLTIME';
          break;
        case 'part-time':
          employmentTypes = 'PARTTIME';
          break;
        case 'contract':
          employmentTypes = 'CONTRACTOR';
          break;
        case 'internship':
          employmentTypes = 'INTERN';
          break;
      }
    }

    // Build search query
    let searchQuery = query || 'software developer';
    if (location && !remote) {
      searchQuery += ` in ${location}`;
    }

    const searchParams = {
      query: searchQuery,
      page: page?.toString() || '1',
      num_pages: '1',
      country: 'US',
      employment_types: employmentTypes,
      remote_jobs_only: remote || false,
      date_posted: 'month'
    };

    // Add experience level filter
    if (experienceLevel) {
      switch (experienceLevel.toLowerCase()) {
        case 'entry level':
        case 'junior':
          searchParams.job_requirements = 'under_3_years_experience';
          break;
        case 'mid level':
        case 'intermediate':
          searchParams.job_requirements = 'more_than_3_years_experience';
          break;
        case 'senior':
          searchParams.job_requirements = 'more_than_3_years_experience';
          break;
      }
    }

    const result = await jsearchAPI.searchJobs(searchParams);

    if (!result.success) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch jobs from JSearch',
        error: result.error,
        jobs: []
      });
    }

    // Transform JSearch data to match your app's format
    const transformedJobs = result.data.map(job => ({
      _id: job.job_id,
      title: job.job_title,
      company: job.employer_name,
      location: job.job_city && job.job_state 
        ? `${job.job_city}, ${job.job_state}` 
        : job.job_country,
      description: job.job_description,
      jobType: job.job_employment_type,
      isRemote: job.job_is_remote,
      salary: {
        min: job.job_min_salary,
        max: job.job_max_salary,
        currency: job.job_salary_currency
      },
      applyLink: job.job_apply_link,
      postedDate: job.job_posted_at_datetime_utc,
      expirationDate: job.job_offer_expiration_datetime_utc,
      publisher: job.job_publisher,
      requiredSkills: job.job_required_skills || [],
      benefits: job.job_benefits || [],
      highlights: job.job_highlights || {},
      source: 'JSearch',
      isActive: true,
      matchScore: jsearchAPI.calculateMatchScore(job, searchQuery)
    }));

    console.log(`✅ JSearch API returned ${transformedJobs.length} jobs`);

    res.json({
      success: true,
      jobs: transformedJobs,
      total: transformedJobs.length,
      currentPage: parseInt(page) || 1,
      totalPages: 1, // JSearch returns one page at a time
      source: 'JSearch',
      searchParams,
      next: result.data.length >= 10, // Assume more pages if we got 10 results
      previous: (parseInt(page) || 1) > 1
    });

  } catch (error) {
    console.error('❌ JSearch fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch jobs from JSearch',
      error: error.message,
      jobs: []
    });
  }
});

/**
 * Get job details from JSearch API
 * GET /api/jobs/jsearch/:jobId
 */
router.get('/jsearch/:jobId', async (req, res) => {
  try {
    const { jobId } = req.params;

    console.log('📋 Fetching JSearch job details for:', jobId);

    if (!jsearchAPI.isAvailable()) {
      return res.status(503).json({
        success: false,
        message: 'JSearch API service is currently unavailable'
      });
    }

    const result = await jsearchAPI.getJobDetails(jobId);

    if (!result.success) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
        error: result.error
      });
    }

    // Transform job details to match your app's format
    const job = result.data;
    const transformedJob = {
      _id: job.job_id,
      title: job.job_title,
      company: job.employer_name,
      location: job.job_city && job.job_state 
        ? `${job.job_city}, ${job.job_state}` 
        : job.job_country,
      description: job.job_description,
      jobType: job.job_employment_type,
      isRemote: job.job_is_remote,
      salary: {
        min: job.job_min_salary,
        max: job.job_max_salary,
        currency: job.job_salary_currency
      },
      applyLink: job.job_apply_link,
      postedDate: job.job_posted_at_datetime_utc,
      expirationDate: job.job_offer_expiration_datetime_utc,
      publisher: job.job_publisher,
      requiredSkills: job.job_required_skills || [],
      benefits: job.job_benefits || [],
      highlights: job.job_highlights || {},
      source: 'JSearch'
    };

    res.json({
      success: true,
      job: transformedJob
    });

  } catch (error) {
    console.error('❌ JSearch job details error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job details',
      error: error.message
    });
  }
});

module.exports = router;