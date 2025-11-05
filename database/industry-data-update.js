const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../backend/.env') });

const mongoose = require('mongoose');
const Skill = require('../backend/models/Skill');
const Career = require('../backend/models/Career');
const Job = require('../backend/models/Job');

// Comprehensive industry-level skills data
const industrySkills = [
  // Programming Languages
  { skillName: 'Java', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '3 months', description: 'Enterprise-level programming language', tags: ['programming', 'backend', 'enterprise'], popularity: 90, demandScore: 88 },
  { skillName: 'C++', category: 'Technical', difficulty: 'Advanced', estimatedLearningTime: '4 months', description: 'System programming and performance-critical applications', tags: ['programming', 'system', 'performance'], popularity: 75, demandScore: 70 },
  { skillName: 'C#', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '3 months', description: 'Microsoft .NET framework programming', tags: ['programming', 'microsoft', 'enterprise'], popularity: 80, demandScore: 75 },
  { skillName: 'PHP', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '2 months', description: 'Server-side web development language', tags: ['web-development', 'backend', 'server'], popularity: 70, demandScore: 65 },
  { skillName: 'Ruby', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Dynamic programming language for web development', tags: ['programming', 'web-development', 'ruby-on-rails'], popularity: 60, demandScore: 55 },
  { skillName: 'Go', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Google\'s programming language for scalable systems', tags: ['programming', 'google', 'scalability'], popularity: 65, demandScore: 70 },
  { skillName: 'Rust', category: 'Technical', difficulty: 'Advanced', estimatedLearningTime: '4 months', description: 'Systems programming language focused on safety', tags: ['programming', 'system', 'safety'], popularity: 55, demandScore: 60 },
  { skillName: 'Swift', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '3 months', description: 'Apple\'s programming language for iOS development', tags: ['mobile', 'ios', 'apple'], popularity: 65, demandScore: 70 },
  { skillName: 'Kotlin', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Modern programming language for Android development', tags: ['mobile', 'android', 'kotlin'], popularity: 70, demandScore: 75 },
  { skillName: 'TypeScript', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Typed superset of JavaScript', tags: ['programming', 'frontend', 'backend'], popularity: 85, demandScore: 82 },

  // Web Technologies
  { skillName: 'Vue.js', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Progressive JavaScript framework', tags: ['frontend', 'javascript', 'framework'], popularity: 75, demandScore: 70 },
  { skillName: 'Angular', category: 'Technical', difficulty: 'Advanced', estimatedLearningTime: '4 months', description: 'Google\'s comprehensive web application framework', tags: ['frontend', 'javascript', 'google'], popularity: 80, demandScore: 75 },
  { skillName: 'Svelte', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Compile-time optimized web framework', tags: ['frontend', 'javascript', 'performance'], popularity: 50, demandScore: 55 },
  { skillName: 'Next.js', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'React framework for production applications', tags: ['react', 'fullstack', 'ssr'], popularity: 85, demandScore: 80 },
  { skillName: 'Express.js', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Fast web framework for Node.js', tags: ['backend', 'nodejs', 'api'], popularity: 85, demandScore: 80 },
  { skillName: 'Django', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Python web framework', tags: ['backend', 'python', 'web'], popularity: 78, demandScore: 75 },
  { skillName: 'Ruby on Rails', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Web framework for Ruby', tags: ['backend', 'ruby', 'web'], popularity: 60, demandScore: 55 },

  // Databases & Data
  { skillName: 'PostgreSQL', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Advanced open-source relational database', tags: ['database', 'sql', 'relational'], popularity: 80, demandScore: 75 },
  { skillName: 'MySQL', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Popular open-source relational database', tags: ['database', 'sql', 'web'], popularity: 85, demandScore: 80 },
  { skillName: 'Redis', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '1 month', description: 'In-memory data structure store', tags: ['database', 'cache', 'performance'], popularity: 70, demandScore: 75 },
  { skillName: 'Elasticsearch', category: 'Technical', difficulty: 'Advanced', estimatedLearningTime: '3 months', description: 'Distributed search and analytics engine', tags: ['search', 'analytics', 'big-data'], popularity: 60, demandScore: 65 },
  { skillName: 'Apache Spark', category: 'Technical', difficulty: 'Advanced', estimatedLearningTime: '3 months', description: 'Distributed data processing', tags: ['big-data', 'analytics', 'etl'], popularity: 70, demandScore: 75 },
  { skillName: 'Airflow', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Workflow orchestration', tags: ['data', 'orchestration', 'etl'], popularity: 65, demandScore: 70 },
  { skillName: 'Tableau', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Business intelligence and visualization', tags: ['bi', 'data-visualization', 'analytics'], popularity: 80, demandScore: 78 },
  { skillName: 'Power BI', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Microsoft BI platform', tags: ['bi', 'data-visualization', 'microsoft'], popularity: 82, demandScore: 80 },
  { skillName: 'Looker', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'BI and data platform', tags: ['bi', 'analytics', 'data-modeling'], popularity: 65, demandScore: 60 },
  { skillName: 'Pandas', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '1 month', description: 'Python data analysis library', tags: ['data-science', 'python', 'analytics'], popularity: 85, demandScore: 85 },
  { skillName: 'NumPy', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '1 month', description: 'Scientific computing in Python', tags: ['data-science', 'python'], popularity: 80, demandScore: 80 },
  { skillName: 'TensorFlow', category: 'Technical', difficulty: 'Advanced', estimatedLearningTime: '3 months', description: 'Deep learning framework', tags: ['ai', 'ml', 'deep-learning'], popularity: 75, demandScore: 80 },
  { skillName: 'PyTorch', category: 'Technical', difficulty: 'Advanced', estimatedLearningTime: '3 months', description: 'Deep learning library', tags: ['ai', 'ml', 'deep-learning'], popularity: 78, demandScore: 82 },
  { skillName: 'scikit-learn', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Machine learning in Python', tags: ['ml', 'python'], popularity: 80, demandScore: 78 },

  // Cloud & DevOps
  { skillName: 'Kubernetes', category: 'Technical', difficulty: 'Advanced', estimatedLearningTime: '4 months', description: 'Container orchestration platform', tags: ['devops', 'containers', 'orchestration'], popularity: 75, demandScore: 85 },
  { skillName: 'Terraform', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Infrastructure as Code tool', tags: ['devops', 'infrastructure', 'automation'], popularity: 65, demandScore: 70 },
  { skillName: 'Jenkins', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Continuous Integration/Continuous Deployment', tags: ['devops', 'ci-cd', 'automation'], popularity: 70, demandScore: 65 },
  { skillName: 'Azure', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '3 months', description: 'Microsoft cloud computing platform', tags: ['cloud', 'microsoft', 'infrastructure'], popularity: 75, demandScore: 80 },
  { skillName: 'Google Cloud Platform', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '3 months', description: 'Google\'s cloud computing services', tags: ['cloud', 'google', 'infrastructure'], popularity: 70, demandScore: 75 },
  { skillName: 'Ansible', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '1 month', description: 'IT automation tool', tags: ['devops', 'automation', 'configuration'], popularity: 65, demandScore: 68 },

  // Mobile & Cross-Platform
  { skillName: 'React Native', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Cross-platform mobile development', tags: ['mobile', 'react', 'javascript'], popularity: 78, demandScore: 75 },
  { skillName: 'Flutter', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Google UI toolkit for mobile apps', tags: ['mobile', 'dart', 'cross-platform'], popularity: 75, demandScore: 72 },
  { skillName: 'SwiftUI', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'UI framework for iOS', tags: ['ios', 'apple', 'ui'], popularity: 65, demandScore: 68 },

  // QA & Testing
  { skillName: 'Selenium', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '1 month', description: 'Browser automation framework', tags: ['qa', 'testing', 'automation'], popularity: 70, demandScore: 68 },
  { skillName: 'Cypress', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '1 month', description: 'Web testing tool', tags: ['qa', 'testing', 'javascript'], popularity: 65, demandScore: 65 },
  { skillName: 'Jest', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '2 weeks', description: 'JavaScript testing framework', tags: ['testing', 'javascript', 'unit-testing'], popularity: 75, demandScore: 70 },

  // Networking & Security
  { skillName: 'TCP/IP', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '1 month', description: 'Networking fundamentals', tags: ['networking', 'infrastructure'], popularity: 70, demandScore: 65 },
  { skillName: 'Cisco Networking', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Routing and switching', tags: ['networking', 'cisco'], popularity: 65, demandScore: 60 },
  { skillName: 'Penetration Testing', category: 'Technical', difficulty: 'Advanced', estimatedLearningTime: '3 months', description: 'Offensive security testing', tags: ['cybersecurity', 'security', 'pentest'], popularity: 60, demandScore: 70 },
  { skillName: 'SIEM (Splunk)', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Security information and event management', tags: ['security', 'operations', 'splunk'], popularity: 60, demandScore: 65 },
  { skillName: 'ISO 27001', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Information security management standard', tags: ['security', 'compliance'], popularity: 55, demandScore: 60 },

  // Embedded & Hardware
  { skillName: 'ARM Architecture', category: 'Technical', difficulty: 'Advanced', estimatedLearningTime: '3 months', description: 'Embedded systems programming', tags: ['embedded', 'hardware', 'firmware'], popularity: 50, demandScore: 55 },
  { skillName: 'RTOS', category: 'Technical', difficulty: 'Advanced', estimatedLearningTime: '3 months', description: 'Real-time operating systems', tags: ['embedded', 'realtime'], popularity: 45, demandScore: 50 },

  // ERP & CRM
  { skillName: 'SAP', category: 'Business', difficulty: 'Advanced', estimatedLearningTime: '4 months', description: 'Enterprise resource planning platform', tags: ['erp', 'enterprise', 'operations'], popularity: 75, demandScore: 80 },
  { skillName: 'Oracle ERP', category: 'Business', difficulty: 'Advanced', estimatedLearningTime: '4 months', description: 'Enterprise resource planning by Oracle', tags: ['erp', 'oracle', 'operations'], popularity: 60, demandScore: 65 },
  { skillName: 'Salesforce Administration', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'CRM platform administration', tags: ['crm', 'sales', 'cloud'], popularity: 80, demandScore: 78 },
  { skillName: 'Salesforce Apex', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Salesforce programming language', tags: ['crm', 'salesforce', 'backend'], popularity: 65, demandScore: 60 },

  // BI & Analytics (additional)
  { skillName: 'ETL (Informatica)', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Data integration platform skills', tags: ['etl', 'data-integration', 'bi'], popularity: 55, demandScore: 55 },
  { skillName: 'Talend', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Open-source ETL tool', tags: ['etl', 'data', 'integration'], popularity: 50, demandScore: 50 },

  // Marketing
  { skillName: 'SEO', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Search engine optimization', tags: ['marketing', 'seo', 'content'], popularity: 80, demandScore: 75 },
  { skillName: 'SEM', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Search engine marketing', tags: ['marketing', 'ads', 'ppc'], popularity: 70, demandScore: 70 },
  { skillName: 'Google Ads', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '1 month', description: 'Paid advertising on Google', tags: ['marketing', 'ppc', 'ads'], popularity: 78, demandScore: 75 },
  { skillName: 'Facebook Ads', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '1 month', description: 'Paid social media advertising', tags: ['marketing', 'social', 'ads'], popularity: 72, demandScore: 70 },
  { skillName: 'Content Marketing', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Content strategy and creation', tags: ['marketing', 'content', 'branding'], popularity: 70, demandScore: 68 },
  { skillName: 'Email Marketing', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Lifecycle and campaign emails', tags: ['marketing', 'automation', 'crm'], popularity: 68, demandScore: 65 },
  { skillName: 'Social Media Management', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Managing social media presence', tags: ['marketing', 'social', 'community'], popularity: 75, demandScore: 70 },

  // Sales & CX
  { skillName: 'Sales Negotiation', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '1 month', description: 'Closing and negotiation techniques', tags: ['sales', 'negotiation', 'b2b'], popularity: 65, demandScore: 65 },
  { skillName: 'CRM (HubSpot)', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Customer relationship management', tags: ['crm', 'sales', 'marketing'], popularity: 60, demandScore: 60 },
  { skillName: 'Customer Success', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Post-sales customer management', tags: ['customer-success', 'retention'], popularity: 65, demandScore: 65 },

  // Finance & Accounting
  { skillName: 'Financial Modeling', category: 'Business', difficulty: 'Advanced', estimatedLearningTime: '3 months', description: 'Modeling company performance', tags: ['finance', 'excel', 'valuation'], popularity: 70, demandScore: 70 },
  { skillName: 'GAAP', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Accounting standards (US GAAP)', tags: ['accounting', 'finance', 'standards'], popularity: 60, demandScore: 60 },
  { skillName: 'IFRS', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'International accounting standards', tags: ['accounting', 'finance', 'standards'], popularity: 55, demandScore: 55 },
  { skillName: 'Advanced Excel', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '1 month', description: 'Formulas, pivot tables, macros', tags: ['excel', 'analytics', 'finance'], popularity: 85, demandScore: 80 },

  // Operations & PM
  { skillName: 'Agile', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '2 weeks', description: 'Agile methodologies', tags: ['agile', 'scrum', 'project-management'], popularity: 80, demandScore: 78 },
  { skillName: 'Scrum', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '2 weeks', description: 'Scrum framework', tags: ['scrum', 'agile', 'project-management'], popularity: 78, demandScore: 76 },
  { skillName: 'Kanban', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '2 weeks', description: 'Lean workflow method', tags: ['kanban', 'lean', 'operations'], popularity: 70, demandScore: 68 },
  { skillName: 'Product Management', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Strategy and delivery for products', tags: ['product', 'strategy', 'roadmap'], popularity: 75, demandScore: 75 },

  // HR & Legal
  { skillName: 'Talent Acquisition', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Recruitment and sourcing', tags: ['hr', 'recruiting'], popularity: 60, demandScore: 60 },
  { skillName: 'Employee Relations', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'HR policies and conflict management', tags: ['hr', 'policy', 'compliance'], popularity: 55, demandScore: 55 },
  { skillName: 'Contract Law Basics', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Legal fundamentals for business', tags: ['legal', 'contracts', 'compliance'], popularity: 50, demandScore: 50 },

  // Healthcare
  { skillName: 'HL7', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Healthcare data interchange standard', tags: ['healthcare', 'interop', 'standards'], popularity: 45, demandScore: 55 },
  { skillName: 'FHIR', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Fast Healthcare Interoperability Resources', tags: ['healthcare', 'interop', 'standards'], popularity: 50, demandScore: 60 },
  { skillName: 'Medical Coding (ICD-10)', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Clinical coding standards', tags: ['healthcare', 'coding', 'billing'], popularity: 55, demandScore: 55 },

  // Manufacturing & Supply Chain
  { skillName: 'Six Sigma', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Process improvement methodology', tags: ['operations', 'quality', 'process'], popularity: 60, demandScore: 60 },
  { skillName: 'Lean Manufacturing', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Waste reduction in production', tags: ['operations', 'manufacturing', 'lean'], popularity: 55, demandScore: 55 },
  { skillName: 'Supply Chain Management', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Logistics and supply chain', tags: ['supply-chain', 'logistics', 'operations'], popularity: 65, demandScore: 65 },

  // Education & Training
  { skillName: 'Instructional Design', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Designing educational experiences', tags: ['education', 'training', 'learning'], popularity: 55, demandScore: 55 },
  { skillName: 'LMS Administration', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Learning management systems', tags: ['education', 'lms', 'training'], popularity: 50, demandScore: 50 },

  // Construction & Real Estate
  { skillName: 'AutoCAD', category: 'Creative', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'CAD software for drafting', tags: ['cad', 'engineering', 'design'], popularity: 70, demandScore: 65 },
  { skillName: 'Revit', category: 'Creative', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'BIM software', tags: ['bim', 'architecture', 'design'], popularity: 60, demandScore: 60 },

  // Hospitality & Tourism
  { skillName: 'Hotel Operations', category: 'Business', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Front office and housekeeping', tags: ['hospitality', 'operations'], popularity: 55, demandScore: 55 },
  { skillName: 'Event Management', category: 'Business', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Planning and executing events', tags: ['events', 'operations', 'marketing'], popularity: 60, demandScore: 60 },

  // Media, Design & Creative
  { skillName: 'Graphic Design', category: 'Creative', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Visual communication and design', tags: ['design', 'branding', 'visual'], popularity: 75, demandScore: 70 },
  { skillName: 'Adobe Photoshop', category: 'Creative', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Image editing software', tags: ['design', 'photoshop', 'graphics'], popularity: 80, demandScore: 75 },
  { skillName: 'Adobe Illustrator', category: 'Creative', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'Vector graphics editor', tags: ['design', 'illustration', 'branding'], popularity: 75, demandScore: 70 },
  { skillName: 'Adobe Premiere Pro', category: 'Creative', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Video editing', tags: ['video', 'editing', 'media'], popularity: 65, demandScore: 60 },
  { skillName: 'After Effects', category: 'Creative', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Motion graphics and VFX', tags: ['motion', 'vfx', 'video'], popularity: 60, demandScore: 55 },
  { skillName: 'Blender', category: 'Creative', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: '3D modeling and animation', tags: ['3d', 'animation', 'design'], popularity: 65, demandScore: 60 },
  { skillName: 'Unity', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'Game engine for 2D/3D', tags: ['game-dev', '3d', 'interactive'], popularity: 70, demandScore: 65 },
  { skillName: 'Unreal Engine', category: 'Technical', difficulty: 'Advanced', estimatedLearningTime: '3 months', description: 'AAA game engine', tags: ['game-dev', '3d', 'real-time'], popularity: 60, demandScore: 55 },

  // Soft Skills (additional)
  { skillName: 'Leadership', category: 'Soft Skills', difficulty: 'Intermediate', estimatedLearningTime: 'Ongoing', description: 'Leading teams and initiatives', tags: ['leadership', 'management', 'teamwork'], popularity: 85, demandScore: 85 },
  { skillName: 'Negotiation', category: 'Soft Skills', difficulty: 'Intermediate', estimatedLearningTime: 'Ongoing', description: 'Reaching agreements effectively', tags: ['negotiation', 'sales', 'conflict'], popularity: 75, demandScore: 75 },
  { skillName: 'Time Management', category: 'Soft Skills', difficulty: 'Beginner', estimatedLearningTime: 'Ongoing', description: 'Prioritization and productivity', tags: ['productivity', 'planning'], popularity: 90, demandScore: 90 },
  { skillName: 'Public Speaking', category: 'Soft Skills', difficulty: 'Intermediate', estimatedLearningTime: 'Ongoing', description: 'Oral presentation skills', tags: ['communication', 'presentation'], popularity: 80, demandScore: 80 },
  { skillName: 'Customer Service', category: 'Soft Skills', difficulty: 'Beginner', estimatedLearningTime: 'Ongoing', description: 'Serving customer needs', tags: ['customer-service', 'support'], popularity: 75, demandScore: 75 },

  // Foundational Core Skills
  { skillName: 'Python', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '2 months', description: 'General-purpose programming language', tags: ['programming', 'python', 'backend', 'data-science'], aliases: ['Python 3'], popularity: 95, demandScore: 95 },
  { skillName: 'JavaScript', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '2 months', description: 'Language of the web', tags: ['programming', 'javascript', 'frontend', 'backend'], aliases: ['JS', 'ECMAScript'], popularity: 98, demandScore: 98 },
  { skillName: 'HTML', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '2 weeks', description: 'Markup language for web pages', tags: ['frontend', 'web', 'html'], aliases: ['HTML5'], popularity: 98, demandScore: 98 },
  { skillName: 'CSS', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '2 weeks', description: 'Stylesheet language for web', tags: ['frontend', 'web', 'css'], aliases: ['CSS3'], popularity: 98, demandScore: 98 },
  { skillName: 'React', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '2 months', description: 'UI library for building web interfaces', tags: ['frontend', 'javascript', 'react'], aliases: ['React.js'], popularity: 95, demandScore: 95 },
  { skillName: 'Node.js', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'JavaScript runtime for server-side development', tags: ['backend', 'javascript', 'nodejs'], aliases: ['Node', 'NodeJS', 'Node js'], popularity: 92, demandScore: 92 },
  { skillName: 'AWS', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '3 months', description: 'Amazon Web Services cloud platform', tags: ['cloud', 'aws', 'infrastructure'], aliases: ['Amazon Web Services'], popularity: 90, demandScore: 92 },
  { skillName: 'Git', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '2 weeks', description: 'Version control system', tags: ['version-control', 'devops', 'collaboration'], popularity: 95, demandScore: 95 },
  { skillName: 'Docker', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '3 weeks', description: 'Containerization platform', tags: ['devops', 'containers', 'deployment'], popularity: 90, demandScore: 90 },
  { skillName: 'Linux', category: 'Technical', difficulty: 'Intermediate', estimatedLearningTime: '1 month', description: 'Operating system and CLI skills', tags: ['os', 'cli', 'devops'], popularity: 88, demandScore: 88 },
  { skillName: 'SQL', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '3 weeks', description: 'Structured Query Language', tags: ['database', 'sql', 'data'], popularity: 95, demandScore: 95 },
  { skillName: 'MongoDB', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '1 month', description: 'NoSQL document database', tags: ['database', 'nosql', 'mongodb'], aliases: ['Mongo'], popularity: 85, demandScore: 85 },
  { skillName: 'Bash', category: 'Technical', difficulty: 'Beginner', estimatedLearningTime: '2 weeks', description: 'Shell scripting for automation', tags: ['shell', 'cli', 'scripting'], aliases: ['Shell Scripting'], popularity: 80, demandScore: 80 }
];

async function updateIndustryData() {
  try {
    console.log('Connecting to MongoDB...');
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skill-career-mapper';
    const conn = await mongoose.connect(mongoURI);
    console.log(`Connected to MongoDB: ${conn.connection.host}/${conn.connection.name}`);

    console.log('Adding industry-level skills...');
    let skillsAdded = 0;
    
    for (const skillData of industrySkills) {
      const existingSkill = await Skill.findOne({ skillName: skillData.skillName });
      if (!existingSkill) {
        await Skill.create(skillData);
        skillsAdded++;
        console.log(`✓ Added skill: ${skillData.skillName}`);
      } else {
        console.log(`- Skill already exists: ${skillData.skillName}`);
      }
    }

    console.log(`\n✅ Skills update complete! Added ${skillsAdded} new skills.`);
    const total = await Skill.countDocuments();
    console.log(`Total skills now in DB: ${total}`);
    
  } catch (error) {
    console.error('❌ Error updating industry data:', error);
  }
}

if (require.main === module) {
  updateIndustryData().then(() => process.exit(0));
}

module.exports = { updateIndustryData };