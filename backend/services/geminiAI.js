const { GoogleGenerativeAI } = require('@google/generative-ai');

class GeminiAIService {
    constructor() {
        if (!process.env.GEMINI_API_KEY) {
            throw new Error('GEMINI_API_KEY is not set in environment variables');
        }
        console.log('Initializing Gemini AI with API key:', process.env.GEMINI_API_KEY.substring(0, 10) + '...');
        this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        this.model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    }

    async generateRoadmap(userSkills, missingSkills, careerName, matchPercentage) {
        try {
            console.log('🤖 Gemini AI: Starting roadmap generation');
            console.log('Input validation:', {
                careerName,
                matchPercentage,
                userSkillsCount: userSkills?.length || 0,
                missingSkillsCount: missingSkills?.length || 0
            });

            // Validate inputs
            if (!careerName || !missingSkills || !Array.isArray(missingSkills) || missingSkills.length === 0) {
                throw new Error('Invalid input parameters for roadmap generation');
            }

            const userSkillNames = (userSkills || []).map(s => s.skillName || s.name || 'Unknown').filter(Boolean);
            const missingSkillNames = missingSkills.map(s => s.skillName || s.name || 'Unknown').filter(Boolean);

            console.log('Processed skills:', { userSkillNames, missingSkillNames });

            const prompt = `You are an expert career counselor. Create a learning roadmap for a student.

Context:
- Target Career: ${careerName}
- Current Match: ${matchPercentage}%
- Current Skills: ${userSkillNames.join(', ') || 'None specified'}
- Missing Skills: ${missingSkillNames.join(', ')}

Create a JSON roadmap with this EXACT structure (no extra text, just valid JSON):

{
  "introduction": "Motivational message about their ${matchPercentage}% progress toward ${careerName}",
  "totalEstimatedTime": "${missingSkillNames.length * 2}-${missingSkillNames.length * 3} weeks",
  "roadmapSteps": [${missingSkillNames.map((skill, index) => `
    {
      "stepNumber": ${index + 1},
      "skillName": "${skill}",
      "importance": "Essential",
      "learningObjectives": [
        "Master ${skill} fundamentals",
        "Apply ${skill} in real projects",
        "Build ${skill} portfolio pieces"
      ],
      "estimatedTime": "2-3 weeks",
      "resources": [
        {
          "title": "${skill} Complete Course",
          "type": "Course",
          "url": "https://www.coursera.org/search?query=${skill}"
        },
        {
          "title": "Free ${skill} Tutorial",
          "type": "Tutorial",
          "url": "https://www.youtube.com/results?search_query=${skill}+tutorial"
        }
      ],
      "projects": [
        {
          "title": "${skill} Practice Project",
          "description": "Build a project demonstrating ${skill} skills",
          "difficulty": "Beginner"
        }
      ],
      "assessmentMethods": ["Complete projects", "Take quizzes", "Build portfolio"],
      "prerequisites": []
    }`).join(',')}
  ],
  "milestones": [
    {
      "week": ${Math.ceil(missingSkillNames.length / 2) * 2},
      "title": "Halfway Checkpoint",
      "description": "Complete first half of missing skills",
      "skillsCompleted": [${missingSkillNames.slice(0, Math.ceil(missingSkillNames.length / 2)).map(s => `"${s}"`).join(', ')}]
    }
  ],
  "successTips": [
    "Set aside 1-2 hours daily for focused learning",
    "Build projects while learning to reinforce concepts",
    "Join online communities for support and networking",
    "Track your progress and celebrate small wins"
  ]
}

Generate a complete roadmap for ALL missing skills: ${missingSkillNames.join(', ')}`;

            console.log('Generating roadmap for:', careerName, 'with', missingSkills.length, 'missing skills');

            const result = await this.model.generateContent(prompt);
            const response = await result.response;
            const text = response.text();

            console.log('AI Response received, length:', text.length);

            // Clean and parse JSON response
            try {
                // Remove any markdown formatting
                let cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

                // Try to find JSON object
                const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    const jsonStr = jsonMatch[0];
                    const parsed = JSON.parse(jsonStr);
                    console.log('Successfully parsed AI response');
                    return parsed;
                } else {
                    console.log('No JSON object found in response, using fallback');
                    return this.createFallbackRoadmap(missingSkills, careerName, matchPercentage);
                }
            } catch (parseError) {
                console.error('JSON parsing failed:', parseError.message);
                console.log('Raw response:', text.substring(0, 500) + '...');
                return this.createFallbackRoadmap(missingSkills, careerName, matchPercentage);
            }
        } catch (error) {
            console.error('Gemini AI Error:', error.message);

            // Check if it's an API key issue
            if (error.message.includes('API_KEY') || error.message.includes('expired') || error.message.includes('invalid')) {
                console.log('🔑 API key issue detected, using fallback roadmap');
            } else {
                console.log('🔄 AI generation failed, using fallback roadmap:', error.message);
            }

            return this.createFallbackRoadmap(missingSkills, careerName, matchPercentage);
        }
    }

    createFallbackRoadmap(missingSkills, careerName, matchPercentage = 0) {
        console.log('📋 Creating comprehensive fallback roadmap for:', careerName);

        const getSkillSpecificResources = (skillName) => {
            const skill = skillName.toLowerCase();

            // Skill-specific resources - matching Roadmap schema (title, url, type only)
            const resourceMap = {
                'javascript': [
                    { title: "JavaScript Fundamentals", type: "Course", url: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/" },
                    { title: "JavaScript: The Complete Guide", type: "Course", url: "https://www.udemy.com/course/javascript-the-complete-guide-2020-beginner-advanced/" },
                    { title: "MDN JavaScript Guide", type: "Documentation", url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide" }
                ],
                'react': [
                    { title: "React Official Tutorial", type: "Tutorial", url: "https://react.dev/learn" },
                    { title: "React - The Complete Guide", type: "Course", url: "https://www.udemy.com/course/react-the-complete-guide-incl-redux/" },
                    { title: "React Documentation", type: "Documentation", url: "https://react.dev/reference/react" }
                ],
                'git': [
                    { title: "Git Handbook", type: "Tutorial", url: "https://guides.github.com/introduction/git-handbook/" },
                    { title: "Git Complete Course", type: "Course", url: "https://www.coursera.org/learn/version-control-with-git" },
                    { title: "Pro Git Book", type: "Book", url: "https://git-scm.com/book/en/v2" }
                ],
                'python': [
                    { title: "Python for Everybody", type: "Course", url: "https://www.coursera.org/specializations/python" },
                    { title: "Complete Python Bootcamp", type: "Course", url: "https://www.udemy.com/course/complete-python-bootcamp/" },
                    { title: "Python Official Tutorial", type: "Documentation", url: "https://docs.python.org/3/tutorial/" }
                ],
                'node.js': [
                    { title: "Node.js Complete Guide", type: "Course", url: "https://www.udemy.com/course/nodejs-the-complete-guide/" },
                    { title: "Node.js Documentation", type: "Documentation", url: "https://nodejs.org/en/docs/" },
                    { title: "freeCodeCamp Node.js", type: "Tutorial", url: "https://www.freecodecamp.org/news/free-8-hour-node-express-course/" }
                ]
            };

            return resourceMap[skill] || [
                { title: `${skillName} Complete Course`, type: "Course", url: `https://www.coursera.org/search?query=${encodeURIComponent(skillName)}` },
                { title: `Free ${skillName} Tutorial`, type: "Tutorial", url: `https://www.youtube.com/results?search_query=${encodeURIComponent(skillName)}+tutorial` },
                { title: `${skillName} Documentation`, type: "Documentation", url: `https://www.google.com/search?q=${encodeURIComponent(skillName)}+official+documentation` }
            ];
        };

        const getSkillSpecificProjects = (skillName) => {
            const skill = skillName.toLowerCase();

            const projectMap = {
                'javascript': [
                    { title: "Interactive Calculator", description: "Build a calculator with advanced functions", difficulty: "Beginner" },
                    { title: "Todo List App", description: "Create a dynamic todo application", difficulty: "Intermediate" }
                ],
                'react': [
                    { title: "Personal Portfolio", description: "Build your portfolio website using React", difficulty: "Beginner" },
                    { title: "E-commerce App", description: "Create a shopping cart application", difficulty: "Intermediate" }
                ],
                'git': [
                    { title: "Version Control Practice", description: "Practice branching, merging, and collaboration", difficulty: "Beginner" },
                    { title: "Open Source Contribution", description: "Contribute to an open source project", difficulty: "Intermediate" }
                ],
                'python': [
                    { title: "Data Analysis Script", description: "Analyze a dataset using Python", difficulty: "Beginner" },
                    { title: "Web Scraper", description: "Build a web scraping application", difficulty: "Intermediate" }
                ]
            };

            return projectMap[skill] || [
                { title: `${skillName} Practice Project`, description: `Build a hands-on project using ${skillName}`, difficulty: "Beginner" }
            ];
        };

        return {
            introduction: `🎉 Congratulations on reaching ${matchPercentage}% skill match for ${careerName}! You're making excellent progress and are well on your way to achieving your career goals. With focused learning on the remaining ${missingSkills.length} skills, you'll be fully qualified for this role. This roadmap will guide you through a structured learning path to bridge the skill gap and unlock new opportunities.`,
            totalEstimatedTime: `${missingSkills.length * 2}-${missingSkills.length * 3} weeks`,
            roadmapSteps: missingSkills.map((skill, index) => ({
                stepNumber: index + 1,
                skillName: skill.skillName,
                importance: skill.importance || 'Important',
                learningObjectives: [
                    `Master the fundamentals of ${skill.skillName}`,
                    `Apply ${skill.skillName} in real-world scenarios`,
                    `Build portfolio projects demonstrating ${skill.skillName} expertise`,
                    `Understand best practices and industry standards`
                ],
                estimatedTime: "2-3 weeks",
                resources: getSkillSpecificResources(skill.skillName),
                projects: getSkillSpecificProjects(skill.skillName),
                assessmentMethods: [
                    "Complete hands-on projects",
                    "Build portfolio pieces",
                    "Take practice quizzes",
                    "Get peer code reviews",
                    "Apply skills in real scenarios"
                ],
                prerequisites: index === 0 ? [] : [missingSkills[index - 1].skillName]
            })),
            milestones: [
                {
                    week: Math.ceil(missingSkills.length / 2) * 2,
                    title: "Halfway Checkpoint",
                    description: `Complete the first ${Math.ceil(missingSkills.length / 2)} skills and build initial projects`,
                    skillsCompleted: missingSkills.slice(0, Math.ceil(missingSkills.length / 2)).map(s => s.skillName)
                },
                {
                    week: missingSkills.length * 2,
                    title: "Final Assessment",
                    description: "Complete all skills and build a comprehensive portfolio project",
                    skillsCompleted: missingSkills.map(s => s.skillName)
                }
            ],
            successTips: [
                "🕒 Dedicate 1-2 hours daily for consistent learning progress",
                "🛠️ Build projects while learning to reinforce concepts practically",
                "👥 Join online communities and forums for support and networking",
                "📊 Track your progress weekly and celebrate small achievements",
                "🔄 Practice regularly and don't be afraid to make mistakes",
                "📚 Combine multiple learning resources for comprehensive understanding",
                "🎯 Focus on one skill at a time to avoid overwhelming yourself",
                "💼 Start building your portfolio early to showcase your progress"
            ]
        };
    }
}

module.exports = new GeminiAIService();