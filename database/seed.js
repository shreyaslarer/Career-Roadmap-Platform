const mongoose = require('mongoose');
const Skill = require('../backend/models/Skill');
const Career = require('../backend/models/Career');
const Job = require('../backend/models/Job');
const Roadmap = require('../backend/models/Roadmap');

// Sample skills data
const skillsData = [
  { skillName: 'JavaScript', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '2 months' },
  { skillName: 'Python', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '1 month' },
  { skillName: 'React', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '3 months' },
  { skillName: 'Node.js', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months' },
  { skillName: 'SQL', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '1 month' },
  { skillName: 'MongoDB', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months' },
  { skillName: 'HTML/CSS', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '3 weeks' },
  { skillName: 'Git', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '2 weeks' },
  { skillName: 'Communication', category: 'Soft Skills', difficulty: 'Beginner', estimatedLearningTime: 'Ongoing' },
  { skillName: 'Problem Solving', category: 'Soft Skills', difficulty: 'Intermediate', estimatedLearningTime: 'Ongoing' }
];

// Sample careers data
const careersData = [
  {
    careerName: 'Frontend Developer',
    description: 'Build user interfaces and web applications',
    avgSalary: { min: 50000, max: 120000, currency: 'USD' },
    jobGrowth: '13% growth expected',
    workEnvironment: ['Remote', 'Office', 'Hybrid'],
    industries: ['Tech', 'E-commerce', 'Media']
  },
  {
    careerName: 'Backend Developer',
    description: 'Develop server-side logic and databases',
    avgSalary: { min: 60000, max: 140000, currency: 'USD' },
    jobGrowth: '15% growth expected',
    workEnvironment: ['Remote', 'Office'],
    industries: ['Tech', 'Finance', 'Healthcare']
  },
  {
    careerName: 'Full Stack Developer',
    description: 'Work on both frontend and backend development',
    avgSalary: { min: 70000, max: 150000, currency: 'USD' },
    jobGrowth: '20% growth expected',
    workEnvironment: ['Remote', 'Office', 'Hybrid'],
    industries: ['Tech', 'Startups', 'Enterprise']
  }
];

// Sample jobs data
const jobsData = [
  {
    title: 'Junior Frontend Developer',
    company: 'TechCorp',
    location: 'San Francisco, CA',
    jobType: 'Full-time',
    description: 'Looking for a junior frontend developer with React experience',
    requiredSkills: ['JavaScript', 'React', 'HTML/CSS'],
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
    applyLink: 'https://example.com/apply/2',
    source: 'Internshala',
    postedDate: new Date(),
    isActive: true
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/skill-career-mapper');
    console.log('Connected to MongoDB');

    // Clear existing data
    await Skill.deleteMany({});
    await Career.deleteMany({});
    await Job.deleteMany({});
    await Roadmap.deleteMany({});
    console.log('Cleared existing data');

    // Insert skills
    const skills = await Skill.insertMany(skillsData);
    console.log(`Inserted ${skills.length} skills`);

    // Create skill mapping for careers
    const skillMap = {};
    skills.forEach(skill => {
      skillMap[skill.skillName] = skill._id;
    });

    // Update careers with skill references
    const careersWithSkills = careersData.map(career => {
      let requiredSkills = [];
      
      if (career.careerName === 'Frontend Developer') {
        requiredSkills = [
          { skillId: skillMap['JavaScript'], importance: 'Essential' },
          { skillId: skillMap['React'], importance: 'Essential' },
          { skillId: skillMap['HTML/CSS'], importance: 'Essential' },
          { skillId: skillMap['Git'], importance: 'Important' }
        ];
      } else if (career.careerName === 'Backend Developer') {
        requiredSkills = [
          { skillId: skillMap['Python'], importance: 'Essential' },
          { skillId: skillMap['Node.js'], importance: 'Important' },
          { skillId: skillMap['SQL'], importance: 'Essential' },
          { skillId: skillMap['MongoDB'], importance: 'Important' }
        ];
      } else if (career.careerName === 'Full Stack Developer') {
        requiredSkills = [
          { skillId: skillMap['JavaScript'], importance: 'Essential' },
          { skillId: skillMap['React'], importance: 'Essential' },
          { skillId: skillMap['Node.js'], importance: 'Essential' },
          { skillId: skillMap['SQL'], importance: 'Important' },
          { skillId: skillMap['Git'], importance: 'Important' }
        ];
      }
      
      return { ...career, requiredSkills };
    });

    // Insert careers
    const careers = await Career.insertMany(careersWithSkills);
    console.log(`Inserted ${careers.length} careers`);

    // Insert jobs
    const jobs = await Job.insertMany(jobsData);
    console.log(`Inserted ${jobs.length} jobs`);

    // Create sample roadmap
    const sampleRoadmap = {
      careerName: 'Frontend Developer',
      targetRole: 'Junior Frontend Developer',
      estimatedDuration: '4 months',
      difficulty: 'Beginner',
      steps: [
        {
          stepNumber: 1,
          title: 'Learn HTML & CSS Fundamentals',
          description: 'Master the building blocks of web development',
          skillsToLearn: [skillMap['HTML/CSS']],
          estimatedTime: '3 weeks',
          resources: [
            { title: 'MDN Web Docs', url: 'https://developer.mozilla.org', type: 'Documentation' },
            { title: 'freeCodeCamp HTML/CSS', url: 'https://freecodecamp.org', type: 'Course' }
          ]
        },
        {
          stepNumber: 2,
          title: 'JavaScript Basics',
          description: 'Learn programming fundamentals with JavaScript',
          skillsToLearn: [skillMap['JavaScript']],
          estimatedTime: '6 weeks',
          resources: [
            { title: 'JavaScript.info', url: 'https://javascript.info', type: 'Tutorial' },
            { title: 'Eloquent JavaScript', url: 'https://eloquentjavascript.net', type: 'Book' }
          ]
        },
        {
          stepNumber: 3,
          title: 'React Framework',
          description: 'Build modern user interfaces with React',
          skillsToLearn: [skillMap['React']],
          estimatedTime: '8 weeks',
          resources: [
            { title: 'React Official Docs', url: 'https://react.dev', type: 'Documentation' },
            { title: 'React Course', url: 'https://example.com/react', type: 'Course' }
          ]
        }
      ],
      prerequisites: [skillMap['HTML/CSS']],
      createdBy: 'Manual'
    };

    const roadmap = await Roadmap.create(sampleRoadmap);
    console.log('Created sample roadmap');

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();