const mongoose = require('mongoose');
const Skill = require('../backend/models/Skill');
const Career = require('../backend/models/Career');
const Job = require('../backend/models/Job');
const Roadmap = require('../backend/models/Roadmap');

// Enhanced skills data with more comprehensive information
const enhancedSkillsData = [
  // Programming Languages
  { 
    skillName: 'JavaScript', 
    category: 'Technical', 
    difficulty: 'Beginner', 
    estimatedLearningTime: '2 months',
    description: 'Dynamic programming language for web development',
    tags: ['programming', 'web-development', 'frontend', 'backend'],
    popularity: 95,
    demandScore: 90,
    resources: [
      { title: 'JavaScript.info', url: 'https://javascript.info', type: 'Tutorial', isFree: true, rating: 5, provider: 'JavaScript.info' },
      { title: 'Eloquent JavaScript', url: 'https://eloquentjavascript.net', type: 'Book', isFree: true, rating: 5, provider: 'Marijn Haverbeke' }
    ]
  },
  { 
    skillName: 'Python', 
    category: 'Technical', 
    difficulty: 'Beginner', 
    estimatedLearningTime: '1 month',
    description: 'Versatile programming language for web, data science, and AI',
    tags: ['programming', 'data-science', 'ai', 'backend'],
    popularity: 92,
    demandScore: 88,
    resources: [
      { title: 'Python.org Tutorial', url: 'https://docs.python.org/3/tutorial/', type: 'Tutorial', isFree: true, rating: 4, provider: 'Python.org' },
      { title: 'Automate the Boring Stuff', url: 'https://automatetheboringstuff.com', type: 'Book', isFree: true, rating: 5, provider: 'Al Sweigart' }
    ]
  },
  
  // Frameworks & Libraries
  { 
    skillName: 'React', 
    category: 'Technical', 
    difficulty: 'Intermediate', 
    estimatedLearningTime: '3 months',
    description: 'Popular JavaScript library for building user interfaces',
    tags: ['frontend', 'javascript', 'ui', 'spa'],
    popularity: 88,
    demandScore: 85,
    resources: [
      { title: 'React Official Docs', url: 'https://react.dev', type: 'Documentation', isFree: true, rating: 5, provider: 'Meta' },
      { title: 'React Course', url: 'https://scrimba.com/learn/learnreact', type: 'Course', isFree: true, rating: 4, provider: 'Scrimba' }
    ]
  },
  { 
    skillName: 'Node.js', 
    category: 'Technical', 
    difficulty: 'Intermediate', 
    estimatedLearningTime: '2 months',
    description: 'JavaScript runtime for server-side development',
    tags: ['backend', 'javascript', 'server', 'api'],
    popularity: 82,
    demandScore: 80,
    resources: [
      { title: 'Node.js Docs', url: 'https://nodejs.org/en/docs/', type: 'Documentation', isFree: true, rating: 4, provider: 'Node.js Foundation' }
    ]
  },
  
  // Databases
  { 
    skillName: 'SQL', 
    category: 'Technical', 
    difficulty: 'Beginner', 
    estimatedLearningTime: '1 month',
    description: 'Standard language for managing relational databases',
    tags: ['database', 'data', 'backend'],
    popularity: 85,
    demandScore: 82,
    resources: [
      { title: 'W3Schools SQL', url: 'https://www.w3schools.com/sql/', type: 'Tutorial', isFree: true, rating: 4, provider: 'W3Schools' }
    ]
  },
  { 
    skillName: 'MongoDB', 
    category: 'Technical', 
    difficulty: 'Intermediate', 
    estimatedLearningTime: '2 months',
    description: 'NoSQL document database for modern applications',
    tags: ['database', 'nosql', 'backend'],
    popularity: 75,
    demandScore: 70,
    resources: [
      { title: 'MongoDB University', url: 'https://university.mongodb.com', type: 'Course', isFree: true, rating: 5, provider: 'MongoDB' }
    ]
  },
  
  // Web Technologies
  { 
    skillName: 'HTML/CSS', 
    category: 'Technical', 
    difficulty: 'Beginner', 
    estimatedLearningTime: '3 weeks',
    description: 'Fundamental technologies for web page structure and styling',
    tags: ['frontend', 'web-development', 'markup', 'styling'],
    popularity: 90,
    demandScore: 75,
    resources: [
      { title: 'MDN Web Docs', url: 'https://developer.mozilla.org', type: 'Documentation', isFree: true, rating: 5, provider: 'Mozilla' },
      { title: 'freeCodeCamp', url: 'https://freecodecamp.org', type: 'Course', isFree: true, rating: 5, provider: 'freeCodeCamp' }
    ]
  },
  
  // Tools & Platforms
  { 
    skillName: 'Git', 
    category: 'Technical', 
    difficulty: 'Beginner', 
    estimatedLearningTime: '2 weeks',
    description: 'Version control system for tracking code changes',
    tags: ['tools', 'version-control', 'collaboration'],
    popularity: 95,
    demandScore: 85,
    resources: [
      { title: 'Git Handbook', url: 'https://guides.github.com/introduction/git-handbook/', type: 'Tutorial', isFree: true, rating: 4, provider: 'GitHub' }
    ]
  },
  { 
    skillName: 'Docker', 
    category: 'Technical', 
    difficulty: 'Intermediate', 
    estimatedLearningTime: '1 month',
    description: 'Containerization platform for application deployment',
    tags: ['devops', 'containers', 'deployment'],
    popularity: 78,
    demandScore: 75
  },
  { 
    skillName: 'AWS', 
    category: 'Technical', 
    difficulty: 'Advanced', 
    estimatedLearningTime: '3 months',
    description: 'Amazon Web Services cloud computing platform',
    tags: ['cloud', 'devops', 'infrastructure'],
    popularity: 80,
    demandScore: 85
  },
  
  // Soft Skills
  { 
    skillName: 'Communication', 
    category: 'Soft Skills', 
    difficulty: 'Beginner', 
    estimatedLearningTime: 'Ongoing',
    description: 'Effective verbal and written communication skills',
    tags: ['soft-skills', 'teamwork', 'leadership'],
    popularity: 100,
    demandScore: 95
  },
  { 
    skillName: 'Problem Solving', 
    category: 'Soft Skills', 
    difficulty: 'Intermediate', 
    estimatedLearningTime: 'Ongoing',
    description: 'Analytical thinking and creative problem-solving abilities',
    tags: ['soft-skills', 'critical-thinking', 'analysis'],
    popularity: 98,
    demandScore: 92
  },
  { 
    skillName: 'Project Management', 
    category: 'Business', 
    difficulty: 'Intermediate', 
    estimatedLearningTime: '2 months',
    description: 'Planning, executing, and managing projects effectively',
    tags: ['management', 'planning', 'leadership'],
    popularity: 85,
    demandScore: 80
  },
  
  // Design & Creative
  { 
    skillName: 'UI/UX Design', 
    category: 'Creative', 
    difficulty: 'Intermediate', 
    estimatedLearningTime: '4 months',
    description: 'User interface and user experience design principles',
    tags: ['design', 'user-experience', 'frontend'],
    popularity: 82,
    demandScore: 78
  },
  { 
    skillName: 'Figma', 
    category: 'Creative', 
    difficulty: 'Beginner', 
    estimatedLearningTime: '1 month',
    description: 'Collaborative design tool for UI/UX design',
    tags: ['design', 'tools', 'prototyping'],
    popularity: 75,
    demandScore: 70
  }
];

// Enhanced careers data
const enhancedCareersData = [
  {
    careerName: 'Frontend Developer',
    description: 'Build user interfaces and web applications using modern frameworks',
    avgSalary: { min: 50000, max: 120000, currency: 'USD' },
    jobGrowth: '13% growth expected',
    workEnvironment: ['Remote', 'Office', 'Hybrid'],
    industries: ['Tech', 'E-commerce', 'Media', 'Finance'],
    experienceLevel: 'Entry Level',
    educationRequirements: ['Bachelor\'s degree in Computer Science or related field', 'Coding bootcamp', 'Self-taught with portfolio'],
    certifications: ['AWS Certified Developer', 'Google Developer Certification'],
    marketDemand: 'High',
    tags: ['web-development', 'javascript', 'react', 'frontend']
  },
  {
    careerName: 'Backend Developer',
    description: 'Develop server-side logic, databases, and APIs',
    avgSalary: { min: 60000, max: 140000, currency: 'USD' },
    jobGrowth: '15% growth expected',
    workEnvironment: ['Remote', 'Office'],
    industries: ['Tech', 'Finance', 'Healthcare', 'E-commerce'],
    experienceLevel: 'Entry Level',
    educationRequirements: ['Bachelor\'s degree in Computer Science', 'Software Engineering degree'],
    certifications: ['AWS Solutions Architect', 'MongoDB Certified Developer'],
    marketDemand: 'Very High',
    tags: ['backend', 'api', 'database', 'server']
  },
  {
    careerName: 'Full Stack Developer',
    description: 'Work on both frontend and backend development',
    avgSalary: { min: 70000, max: 150000, currency: 'USD' },
    jobGrowth: '20% growth expected',
    workEnvironment: ['Remote', 'Office', 'Hybrid'],
    industries: ['Tech', 'Startups', 'Enterprise', 'Consulting'],
    experienceLevel: 'Mid Level',
    educationRequirements: ['Bachelor\'s degree in Computer Science', 'Coding bootcamp with full-stack focus'],
    certifications: ['Full Stack Web Developer Certification', 'MEAN/MERN Stack Certification'],
    marketDemand: 'Very High',
    tags: ['full-stack', 'javascript', 'web-development']
  },
  {
    careerName: 'Data Scientist',
    description: 'Analyze complex data to help organizations make informed decisions',
    avgSalary: { min: 80000, max: 160000, currency: 'USD' },
    jobGrowth: '25% growth expected',
    workEnvironment: ['Remote', 'Office', 'Hybrid'],
    industries: ['Tech', 'Finance', 'Healthcare', 'Retail'],
    experienceLevel: 'Mid Level',
    educationRequirements: ['Master\'s degree in Data Science', 'Bachelor\'s in Statistics/Math/CS'],
    certifications: ['Google Data Analytics Certificate', 'IBM Data Science Certificate'],
    marketDemand: 'Very High',
    tags: ['data-science', 'python', 'machine-learning', 'analytics']
  },
  {
    careerName: 'DevOps Engineer',
    description: 'Bridge development and operations to improve deployment and infrastructure',
    avgSalary: { min: 75000, max: 145000, currency: 'USD' },
    jobGrowth: '18% growth expected',
    workEnvironment: ['Remote', 'Office'],
    industries: ['Tech', 'Cloud Services', 'Enterprise'],
    experienceLevel: 'Mid Level',
    educationRequirements: ['Bachelor\'s degree in Computer Science', 'System Administration experience'],
    certifications: ['AWS DevOps Engineer', 'Docker Certified Associate', 'Kubernetes Administrator'],
    marketDemand: 'High',
    tags: ['devops', 'cloud', 'automation', 'infrastructure']
  },
  {
    careerName: 'UI/UX Designer',
    description: 'Design user interfaces and experiences for digital products',
    avgSalary: { min: 55000, max: 125000, currency: 'USD' },
    jobGrowth: '12% growth expected',
    workEnvironment: ['Remote', 'Office', 'Hybrid'],
    industries: ['Tech', 'Design Agencies', 'E-commerce', 'Media'],
    experienceLevel: 'Entry Level',
    educationRequirements: ['Bachelor\'s in Design', 'UX/UI Bootcamp', 'Portfolio-based hiring'],
    certifications: ['Google UX Design Certificate', 'Adobe Certified Expert'],
    marketDemand: 'High',
    tags: ['design', 'user-experience', 'prototyping', 'research']
  }
];

async function seedEnhancedDatabase() {
  try {
    // Connect to MongoDB
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skill-career-mapper';
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Skill.deleteMany({});
    await Career.deleteMany({});
    await Job.deleteMany({});
    await Roadmap.deleteMany({});
    console.log('Cleared existing data');

    // Insert enhanced skills
    const skills = await Skill.insertMany(enhancedSkillsData);
    console.log(`Inserted ${skills.length} enhanced skills`);

    // Create skill mapping for careers
    const skillMap = {};
    skills.forEach(skill => {
      skillMap[skill.skillName] = skill._id;
    });

    // Update careers with skill references and enhanced data
    const careersWithSkills = enhancedCareersData.map(career => {
      let requiredSkills = [];
      
      switch (career.careerName) {
        case 'Frontend Developer':
          requiredSkills = [
            { skillId: skillMap['JavaScript'], importance: 'Essential' },
            { skillId: skillMap['React'], importance: 'Essential' },
            { skillId: skillMap['HTML/CSS'], importance: 'Essential' },
            { skillId: skillMap['Git'], importance: 'Important' },
            { skillId: skillMap['UI/UX Design'], importance: 'Nice-to-have' }
          ];
          break;
        case 'Backend Developer':
          requiredSkills = [
            { skillId: skillMap['Python'], importance: 'Essential' },
            { skillId: skillMap['Node.js'], importance: 'Important' },
            { skillId: skillMap['SQL'], importance: 'Essential' },
            { skillId: skillMap['MongoDB'], importance: 'Important' },
            { skillId: skillMap['Git'], importance: 'Essential' }
          ];
          break;
        case 'Full Stack Developer':
          requiredSkills = [
            { skillId: skillMap['JavaScript'], importance: 'Essential' },
            { skillId: skillMap['React'], importance: 'Essential' },
            { skillId: skillMap['Node.js'], importance: 'Essential' },
            { skillId: skillMap['SQL'], importance: 'Important' },
            { skillId: skillMap['Git'], importance: 'Essential' },
            { skillId: skillMap['MongoDB'], importance: 'Important' }
          ];
          break;
        case 'Data Scientist':
          requiredSkills = [
            { skillId: skillMap['Python'], importance: 'Essential' },
            { skillId: skillMap['SQL'], importance: 'Essential' },
            { skillId: skillMap['Problem Solving'], importance: 'Essential' },
            { skillId: skillMap['Communication'], importance: 'Important' }
          ];
          break;
        case 'DevOps Engineer':
          requiredSkills = [
            { skillId: skillMap['Docker'], importance: 'Essential' },
            { skillId: skillMap['AWS'], importance: 'Essential' },
            { skillId: skillMap['Git'], importance: 'Essential' },
            { skillId: skillMap['Python'], importance: 'Important' }
          ];
          break;
        case 'UI/UX Designer':
          requiredSkills = [
            { skillId: skillMap['UI/UX Design'], importance: 'Essential' },
            { skillId: skillMap['Figma'], importance: 'Essential' },
            { skillId: skillMap['Communication'], importance: 'Important' },
            { skillId: skillMap['Problem Solving'], importance: 'Important' }
          ];
          break;
      }
      
      return { ...career, requiredSkills };
    });

    // Insert enhanced careers
    const careers = await Career.insertMany(careersWithSkills);
    console.log(`Inserted ${careers.length} enhanced careers`);

    // Create sample jobs with more variety
    const sampleJobs = [
      {
        title: 'Junior Frontend Developer',
        company: 'TechCorp',
        location: 'San Francisco, CA',
        jobType: 'Full-time',
        description: 'Looking for a junior frontend developer with React experience',
        requiredSkills: ['JavaScript', 'React', 'HTML/CSS'],
        preferredSkills: ['Git', 'UI/UX Design'],
        salary: { min: 60000, max: 80000, currency: 'USD' },
        applyLink: 'https://example.com/apply/1',
        source: 'LinkedIn',
        postedDate: new Date(),
        isActive: true
      },
      {
        title: 'Python Developer Intern',
        company: 'DataStart',
        location: 'Remote',
        jobType: 'Internship',
        description: 'Internship opportunity for Python developers',
        requiredSkills: ['Python', 'SQL'],
        preferredSkills: ['Git', 'Problem Solving'],
        applyLink: 'https://example.com/apply/2',
        source: 'Internshala',
        postedDate: new Date(),
        isActive: true
      },
      {
        title: 'Full Stack Developer',
        company: 'StartupXYZ',
        location: 'Austin, TX',
        jobType: 'Full-time',
        description: 'Full stack developer for growing startup',
        requiredSkills: ['JavaScript', 'React', 'Node.js', 'MongoDB'],
        preferredSkills: ['AWS', 'Docker'],
        salary: { min: 75000, max: 95000, currency: 'USD' },
        applyLink: 'https://example.com/apply/3',
        source: 'Indeed',
        postedDate: new Date(),
        isActive: true
      }
    ];

    const jobs = await Job.insertMany(sampleJobs);
    console.log(`Inserted ${jobs.length} sample jobs`);

    console.log('Enhanced database seeded successfully!');
    console.log('Run this script with: node database/enhanced-seed.js');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding enhanced database:', error);
    process.exit(1);
  }
}

// Only run if this file is executed directly
if (require.main === module) {
  seedEnhancedDatabase();
}

module.exports = { seedEnhancedDatabase };