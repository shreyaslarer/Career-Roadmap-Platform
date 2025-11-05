const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });
const mongoose = require('mongoose');
const Skill = require('../backend/models/Skill');
const Career = require('../backend/models/Career');

// Comprehensive industry-level careers data
const industryCareers = [
  {
    careerName: 'Mobile App Developer',
    description: 'Design and develop mobile applications for iOS and Android platforms',
    avgSalary: { min: 65000, max: 130000, currency: 'USD' },
    jobGrowth: '22% growth expected',
    workEnvironment: ['Remote', 'Office', 'Hybrid'],
    industries: ['Tech', 'Mobile', 'Gaming', 'E-commerce'],
    experienceLevel: 'Entry Level',
    educationRequirements: ['Bachelor\'s in Computer Science', 'Mobile Development Bootcamp'],
    certifications: ['Google Android Developer', 'Apple iOS Developer'],
    marketDemand: 'Very High',
    tags: ['mobile', 'ios', 'android', 'apps'],
    requiredSkillNames: ['React Native', 'Flutter', 'Kotlin', 'Swift']
  },
  {
    careerName: 'Cloud Solutions Architect',
    description: 'Design and implement cloud infrastructure and solutions for organizations',
    avgSalary: { min: 120000, max: 200000, currency: 'USD' },
    jobGrowth: '25% growth expected',
    workEnvironment: ['Remote', 'Office', 'Hybrid'],
    industries: ['Tech', 'Cloud Services', 'Enterprise', 'Consulting'],
    experienceLevel: 'Senior Level',
    educationRequirements: ['Bachelor\'s in Computer Science', 'Cloud Architecture Certification'],
    certifications: ['AWS Solutions Architect', 'Azure Solutions Architect', 'Google Cloud Architect'],
    marketDemand: 'Very High',
    tags: ['cloud', 'architecture', 'aws', 'azure'],
    requiredSkillNames: ['Kubernetes', 'Terraform', 'Azure', 'Google Cloud Platform']
  },
  {
    careerName: 'Machine Learning Engineer',
    description: 'Develop and deploy machine learning models and AI systems',
    avgSalary: { min: 100000, max: 180000, currency: 'USD' },
    jobGrowth: '35% growth expected',
    workEnvironment: ['Remote', 'Office', 'Research Labs'],
    industries: ['Tech', 'AI/ML', 'Healthcare', 'Finance', 'Automotive'],
    experienceLevel: 'Mid Level',
    educationRequirements: ['Master\'s in Computer Science/AI', 'PhD in Machine Learning'],
    certifications: ['Google ML Engineer', 'AWS ML Specialty', 'TensorFlow Developer'],
    marketDemand: 'Very High',
    tags: ['ai', 'machine-learning', 'python', 'tensorflow'],
    requiredSkillNames: ['TensorFlow', 'PyTorch', 'scikit-learn', 'NumPy', 'Pandas']
  },
  {
    careerName: 'Cybersecurity Analyst',
    description: 'Protect organizations from cyber threats and security breaches',
    avgSalary: { min: 75000, max: 140000, currency: 'USD' },
    jobGrowth: '31% growth expected',
    workEnvironment: ['Office', 'Remote', 'Security Operations Center'],
    industries: ['Cybersecurity', 'Finance', 'Government', 'Healthcare'],
    experienceLevel: 'Entry Level',
    educationRequirements: ['Bachelor\'s in Cybersecurity', 'Information Security Certification'],
    certifications: ['CISSP', 'CEH', 'Security+', 'CISM'],
    marketDemand: 'Very High',
    tags: ['security', 'cybersecurity', 'networking', 'compliance'],
    requiredSkillNames: ['Penetration Testing', 'SIEM (Splunk)', 'ISO 27001', 'TCP/IP']
  },
  {
    careerName: 'Product Manager',
    description: 'Lead product development and strategy from conception to launch',
    avgSalary: { min: 90000, max: 160000, currency: 'USD' },
    jobGrowth: '19% growth expected',
    workEnvironment: ['Office', 'Hybrid', 'Remote'],
    industries: ['Tech', 'Startups', 'E-commerce', 'SaaS'],
    experienceLevel: 'Mid Level',
    educationRequirements: ['Bachelor\'s in Business/Engineering', 'MBA preferred'],
    certifications: ['Certified Product Manager', 'Agile Product Management'],
    marketDemand: 'High',
    tags: ['product-management', 'strategy', 'agile', 'leadership'],
    requiredSkillNames: ['Agile', 'Scrum', 'Kanban', 'Product Management']
  },
  {
    careerName: 'Blockchain Developer',
    description: 'Develop decentralized applications and blockchain solutions',
    avgSalary: { min: 85000, max: 150000, currency: 'USD' },
    jobGrowth: '67% growth expected',
    workEnvironment: ['Remote', 'Office', 'Startups'],
    industries: ['Blockchain', 'Cryptocurrency', 'Fintech', 'Web3'],
    experienceLevel: 'Mid Level',
    educationRequirements: ['Bachelor\'s in Computer Science', 'Blockchain Certification'],
    certifications: ['Certified Blockchain Developer', 'Ethereum Developer'],
    marketDemand: 'High',
    tags: ['blockchain', 'cryptocurrency', 'web3', 'smart-contracts'],
    requiredSkillNames: ['TypeScript', 'PostgreSQL', 'Redis']
  },
  {
    careerName: 'Site Reliability Engineer',
    description: 'Ensure system reliability, scalability, and performance',
    avgSalary: { min: 95000, max: 170000, currency: 'USD' },
    jobGrowth: '21% growth expected',
    workEnvironment: ['Remote', 'Office', 'On-call'],
    industries: ['Tech', 'Cloud Services', 'E-commerce', 'SaaS'],
    experienceLevel: 'Mid Level',
    educationRequirements: ['Bachelor\'s in Computer Science', 'Systems Engineering'],
    certifications: ['AWS DevOps', 'Kubernetes Administrator', 'Google SRE'],
    marketDemand: 'Very High',
    tags: ['sre', 'reliability', 'monitoring', 'automation'],
    requiredSkillNames: ['Kubernetes', 'Terraform', 'Jenkins', 'Redis']
  },
  {
    careerName: 'Game Developer',
    description: 'Create video games for various platforms and devices',
    avgSalary: { min: 60000, max: 120000, currency: 'USD' },
    jobGrowth: '11% growth expected',
    workEnvironment: ['Office', 'Remote', 'Game Studios'],
    industries: ['Gaming', 'Entertainment', 'Mobile', 'VR/AR'],
    experienceLevel: 'Entry Level',
    educationRequirements: ['Bachelor\'s in Game Development', 'Computer Science with Game Focus'],
    certifications: ['Unity Certified Developer', 'Unreal Engine Certification'],
    marketDemand: 'Medium',
    tags: ['gaming', 'unity', 'unreal-engine', 'graphics'],
    requiredSkillNames: ['Unity', 'Unreal Engine', 'Blender']
  }
];

// Additional careers across industries (student-friendly + working professional roles)
const additionalCareers = [
  {
    careerName: 'Data Analyst',
    description: 'Analyze data to provide insights and support decision-making',
    industries: ['Tech', 'Finance', 'Healthcare', 'Retail'],
    experienceLevel: 'Entry Level',
    marketDemand: 'Very High',
    tags: ['analytics', 'bi', 'data'],
    requiredSkillNames: ['Pandas', 'Power BI', 'Tableau', 'Advanced Excel']
  },
  {
    careerName: 'Business Analyst',
    description: 'Bridge business needs and technical solutions',
    industries: ['Enterprise', 'Consulting', 'Finance'],
    experienceLevel: 'Mid Level',
    marketDemand: 'High',
    tags: ['requirements', 'stakeholders'],
    requiredSkillNames: ['Advanced Excel', 'Agile', 'Product Management']
  },
  {
    careerName: 'Frontend Developer',
    description: 'Build user-facing web interfaces',
    industries: ['Tech', 'E-commerce', 'Media'],
    experienceLevel: 'Entry Level',
    marketDemand: 'Very High',
    tags: ['frontend', 'web'],
    requiredSkillNames: ['TypeScript', 'Vue.js', 'Angular']
  },
  {
    careerName: 'Backend Developer',
    description: 'Build and maintain server-side systems and APIs',
    industries: ['Tech', 'SaaS', 'E-commerce'],
    experienceLevel: 'Entry Level',
    marketDemand: 'Very High',
    tags: ['backend', 'api'],
    requiredSkillNames: ['Express.js', 'PostgreSQL', 'MySQL', 'Redis']
  },
  {
    careerName: 'Full-Stack Developer',
    description: 'Work across frontend and backend to deliver features end-to-end',
    industries: ['Tech', 'Startups', 'SaaS'],
    experienceLevel: 'Mid Level',
    marketDemand: 'Very High',
    tags: ['fullstack'],
    requiredSkillNames: ['TypeScript', 'Next.js', 'Express.js', 'PostgreSQL']
  },
  {
    careerName: 'UI/UX Designer',
    description: 'Design user interfaces and experiences',
    industries: ['Tech', 'Product', 'Media'],
    experienceLevel: 'Entry Level',
    marketDemand: 'High',
    tags: ['design', 'ui', 'ux'],
    requiredSkillNames: ['Graphic Design', 'Adobe Photoshop', 'Adobe Illustrator']
  },
  {
    careerName: 'Graphic Designer',
    description: 'Create visual concepts and brand assets',
    industries: ['Media', 'Marketing', 'Product'],
    experienceLevel: 'Entry Level',
    marketDemand: 'High',
    tags: ['design', 'branding'],
    requiredSkillNames: ['Adobe Photoshop', 'Adobe Illustrator', 'After Effects']
  },
  {
    careerName: 'Video Editor',
    description: 'Edit and produce video content',
    industries: ['Media', 'Marketing', 'Entertainment'],
    experienceLevel: 'Entry Level',
    marketDemand: 'High',
    tags: ['video', 'media'],
    requiredSkillNames: ['Adobe Premiere Pro', 'After Effects']
  },
  {
    careerName: 'Digital Marketer',
    description: 'Plan and execute digital marketing campaigns',
    industries: ['Marketing', 'E-commerce', 'SMBs'],
    experienceLevel: 'Entry Level',
    marketDemand: 'Very High',
    tags: ['marketing', 'growth'],
    requiredSkillNames: ['SEO', 'Google Ads', 'Content Marketing', 'Email Marketing']
  },
  {
    careerName: 'DevOps Engineer',
    description: 'Automate software delivery and infrastructure',
    industries: ['Tech', 'Cloud', 'SaaS'],
    experienceLevel: 'Mid Level',
    marketDemand: 'Very High',
    tags: ['devops', 'automation'],
    requiredSkillNames: ['Kubernetes', 'Terraform', 'Jenkins', 'Ansible']
  },
  {
    careerName: 'Cloud Engineer',
    description: 'Build and maintain cloud-native infrastructure',
    industries: ['Tech', 'Cloud', 'SaaS'],
    experienceLevel: 'Mid Level',
    marketDemand: 'Very High',
    tags: ['cloud', 'infrastructure'],
    requiredSkillNames: ['Azure', 'Google Cloud Platform', 'Kubernetes']
  },
  {
    careerName: 'QA Engineer',
    description: 'Ensure software quality through testing',
    industries: ['Tech', 'SaaS', 'E-commerce'],
    experienceLevel: 'Entry Level',
    marketDemand: 'High',
    tags: ['qa', 'testing'],
    requiredSkillNames: ['Selenium', 'Cypress', 'Jest']
  },
  {
    careerName: 'Data Engineer',
    description: 'Design and build data pipelines and platforms',
    industries: ['Tech', 'Finance', 'Healthcare'],
    experienceLevel: 'Mid Level',
    marketDemand: 'Very High',
    tags: ['data', 'pipelines'],
    requiredSkillNames: ['Apache Spark', 'Airflow', 'PostgreSQL']
  },
  {
    careerName: 'Business Development Representative',
    description: 'Generate pipeline and qualify leads',
    industries: ['SaaS', 'Startups', 'B2B'],
    experienceLevel: 'Entry Level',
    marketDemand: 'High',
    tags: ['sales', 'prospecting'],
    requiredSkillNames: ['Sales Negotiation', 'CRM (HubSpot)', 'Customer Success']
  },
  {
    careerName: 'Customer Support Specialist',
    description: 'Support customers and resolve issues',
    industries: ['SaaS', 'E-commerce', 'Consumer'],
    experienceLevel: 'Entry Level',
    marketDemand: 'Very High',
    tags: ['support', 'service'],
    requiredSkillNames: ['Customer Service', 'Time Management']
  },
  {
    careerName: 'Human Resources Generalist',
    description: 'Handle HR operations and employee lifecycle',
    industries: ['Enterprise', 'SMBs'],
    experienceLevel: 'Mid Level',
    marketDemand: 'High',
    tags: ['hr', 'people'],
    requiredSkillNames: ['Talent Acquisition', 'Employee Relations']
  },
  {
    careerName: 'Financial Analyst',
    description: 'Analyze financial data to guide business decisions',
    industries: ['Finance', 'Consulting', 'Enterprise'],
    experienceLevel: 'Entry Level',
    marketDemand: 'High',
    tags: ['finance', 'analysis'],
    requiredSkillNames: ['Financial Modeling', 'Advanced Excel', 'GAAP', 'IFRS']
  },
  {
    careerName: 'Accountant',
    description: 'Prepare financial records and ensure compliance',
    industries: ['Finance', 'SMBs', 'Enterprise'],
    experienceLevel: 'Mid Level',
    marketDemand: 'High',
    tags: ['accounting', 'compliance'],
    requiredSkillNames: ['GAAP', 'IFRS', 'Advanced Excel']
  },
  {
    careerName: 'Logistics Coordinator',
    description: 'Coordinate supply chain and shipments',
    industries: ['Manufacturing', 'Retail', 'E-commerce'],
    experienceLevel: 'Entry Level',
    marketDemand: 'Medium',
    tags: ['supply-chain', 'operations'],
    requiredSkillNames: ['Supply Chain Management', 'Advanced Excel']
  },
  {
    careerName: 'Civil Engineer',
    description: 'Plan and design infrastructure projects',
    industries: ['Construction', 'Government'],
    experienceLevel: 'Mid Level',
    marketDemand: 'High',
    tags: ['infrastructure', 'design'],
    requiredSkillNames: ['AutoCAD', 'Revit']
  },
  {
    careerName: 'Mechanical Engineer',
    description: 'Design mechanical systems and components',
    industries: ['Manufacturing', 'Automotive'],
    experienceLevel: 'Mid Level',
    marketDemand: 'High',
    tags: ['mechanical', 'design'],
    requiredSkillNames: ['AutoCAD', 'Six Sigma']
  },
  {
    careerName: 'Electrical Engineer',
    description: 'Design and develop electrical systems',
    industries: ['Energy', 'Manufacturing'],
    experienceLevel: 'Mid Level',
    marketDemand: 'High',
    tags: ['electrical', 'systems'],
    requiredSkillNames: ['AutoCAD', 'ISO 27001']
  },
  {
    careerName: 'Teacher',
    description: 'Educate students in academic subjects',
    industries: ['Education'],
    experienceLevel: 'Entry Level',
    marketDemand: 'High',
    tags: ['education', 'teaching'],
    requiredSkillNames: ['Instructional Design', 'LMS Administration']
  },
  {
    careerName: 'Nurse',
    description: 'Provide patient care and support clinical teams',
    industries: ['Healthcare'],
    experienceLevel: 'Entry Level',
    marketDemand: 'Very High',
    tags: ['healthcare', 'clinical'],
    requiredSkillNames: ['Medical Coding (ICD-10)', 'Time Management']
  },
  {
    careerName: 'Content Writer',
    description: 'Create articles, blogs, and marketing content',
    industries: ['Media', 'Marketing', 'E-commerce'],
    experienceLevel: 'Entry Level',
    marketDemand: 'High',
    tags: ['content', 'writing'],
    requiredSkillNames: ['Content Marketing', 'SEO']
  }
];

function buildSkillLookup(skills) {
  const nameMap = new Map();
  const aliasMap = new Map();
  const tagMap = new Map();
  for (const s of skills) {
    if (s.skillName) nameMap.set(s.skillName.toLowerCase(), s);
    for (const a of (s.aliases || [])) {
      const key = String(a).toLowerCase();
      if (!aliasMap.has(key)) aliasMap.set(key, []);
      aliasMap.get(key).push(s);
    }
    for (const t of (s.tags || [])) {
      const key = String(t).toLowerCase();
      if (!tagMap.has(key)) tagMap.set(key, []);
      tagMap.get(key).push(s);
    }
  }
  return { nameMap, aliasMap, tagMap, allSkills: skills };
}

function pickImportance(index) {
  if (index < 2) return 'Essential';
  if (index < 4) return 'Important';
  return 'Nice-to-have';
}

// --- Fuzzy matching helpers ---
function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

function levenshtein(a, b) {
  a = normalize(a); b = normalize(b);
  const m = a.length, n = b.length;
  if (m === 0) return n; if (n === 0) return m;
  const dp = new Array(n + 1);
  for (let j = 0; j <= n; j++) dp[j] = j;
  for (let i = 1; i <= m; i++) {
    let prev = i - 1, curr = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(
        dp[j] + 1,      // deletion
        curr + 1,        // insertion
        prev + cost      // substitution
      );
      prev = tmp; curr = dp[j];
    }
  }
  return dp[n];
}

function fuzzyFindSkill(query, lookup) {
  const qn = normalize(query);
  let best = null;
  let bestScore = Infinity;
  for (const s of lookup.allSkills) {
    const candidates = [s.skillName, ...(s.aliases || [])];
    for (const c of candidates) {
      const cn = normalize(c);
      if (!cn) continue;
      if (cn === qn || cn.includes(qn) || qn.includes(cn)) {
        return s; // strong heuristic match
      }
      const dist = levenshtein(qn, cn);
      const denom = Math.max(qn.length, cn.length) || 1;
      const ratio = dist / denom; // 0.0 exact, 1.0 worst
      if (ratio < bestScore) {
        bestScore = ratio;
        best = s;
      }
    }
  }
  // accept if reasonably close
  return bestScore <= 0.25 ? best : null;
}

async function resolveRequiredSkills(requiredSkillNames, lookup) {
  if (!Array.isArray(requiredSkillNames) || requiredSkillNames.length === 0) return { resolved: [], unresolved: [] };
  const seen = new Set();
  const resolved = [];
  const unresolved = [];
  requiredSkillNames.forEach((n, i) => {
    const key = String(n).toLowerCase();
    let skill = lookup.nameMap.get(key);
    if (!skill) {
      const aliasMatches = (lookup.aliasMap && lookup.aliasMap.get(key)) || [];
      skill = aliasMatches[0];
    }
    if (!skill) {
      const tagMatches = lookup.tagMap.get(key) || [];
      skill = tagMatches[0];
    }
    if (!skill) {
      skill = fuzzyFindSkill(key, lookup);
    }
    if (skill && !seen.has(String(skill._id))) {
      seen.add(String(skill._id));
      resolved.push({ skillId: skill._id, importance: pickImportance(i) });
    } else if (!skill) {
      unresolved.push(n);
    }
  });
  return { resolved, unresolved };
}

async function updateCareersData() {
  try {
    console.log('Connecting to MongoDB...');
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skill-career-mapper';
    const conn = await mongoose.connect(mongoURI);
    console.log(`Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);

    // Load skills once to resolve requiredSkills for careers
    const skills = await Skill.find({}).lean();
    const lookup = buildSkillLookup(skills);

    console.log('Adding industry-level careers...');
    let careersAdded = 0;
    let careersWithUnresolved = 0;
    let totalUnresolved = 0;

    const allCareers = [...industryCareers, ...additionalCareers];

    for (const careerData of allCareers) {
      const existingCareer = await Career.findOne({ careerName: careerData.careerName });
      if (!existingCareer) {
        const { resolved, unresolved } = await resolveRequiredSkills(careerData.requiredSkillNames, lookup);
        const payload = {
          ...careerData,
          requiredSkills: resolved
        };
        delete payload.requiredSkillNames;
        await Career.create(payload);
        careersAdded++;
        const linkMsg = resolved.length ? ` (linked ${resolved.length} skills)` : '';
        console.log(`✓ Added career: ${careerData.careerName}${linkMsg}`);
        if (unresolved.length) {
          console.warn(`  ↳ Unresolved skills for ${careerData.careerName}: ${unresolved.join(', ')}`);
          careersWithUnresolved++;
          totalUnresolved += unresolved.length;
        }
      } else {
        // Backfill missing linked skills for existing careers
        const { resolved, unresolved } = await resolveRequiredSkills(careerData.requiredSkillNames, lookup);
        const existingIds = new Set((existingCareer.requiredSkills || []).map(rs => String(rs.skillId)));
        const additions = resolved.filter(r => !existingIds.has(String(r.skillId)));
        if (additions.length) {
          existingCareer.requiredSkills = [...(existingCareer.requiredSkills || []), ...additions];
          await existingCareer.save();
          console.log(`~ Updated career: ${careerData.careerName} (+${additions.length} skills)`);
        } else {
          console.log(`- Career already exists: ${careerData.careerName}`);
        }
        if (unresolved.length) {
          console.warn(`  ↳ Unresolved skills for ${careerData.careerName}: ${unresolved.join(', ')}`);
          careersWithUnresolved++;
          totalUnresolved += unresolved.length;
        }
      }
    }

    console.log(`\n✅ Careers update complete! Added ${careersAdded} new careers.`);
    const total = await Career.countDocuments();
    console.log(`Total careers now in DB: ${total}`);
    if (careersWithUnresolved > 0) {
      console.log(`Coverage summary: ${careersWithUnresolved} careers had unresolved skills (${totalUnresolved} total names).`);
    } else {
      console.log('Coverage summary: All required skills resolved.');
    }
    
  } catch (error) {
    console.error('❌ Error updating careers data:', error);
  }
}

if (require.main === module) {
  updateCareersData().then(() => process.exit(0));
}

module.exports = { updateCareersData };