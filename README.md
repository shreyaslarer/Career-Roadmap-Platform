# 🚀 Skill-to-Career Path Mapper

**AI-Powered Career Development Ecosystem**

Transform how students and professionals discover career opportunities through AI-powered skill assessment, personalized learning roadmaps, and real job placement assistance.

[![Production Ready](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)](https://github.com/yourusername/skill-career-mapper)
[![MERN Stack](https://img.shields.io/badge/Stack-MERN-blue)](https://github.com/yourusername/skill-career-mapper)
[![AI Powered](https://img.shields.io/badge/AI-Google%20Gemini-orange)](https://github.com/yourusername/skill-career-mapper)
[![Real Jobs](https://img.shields.io/badge/Jobs-JSearch%20API-purple)](https://github.com/yourusername/skill-career-mapper)

## 🎯 **What This Platform Does**

**Complete Career Journey**: Skills Assessment → AI Learning Roadmaps → Real Job Applications → Career Success

### **🌟 Key Features**
- ✅ **Skill Assessment**: 121+ skills across multiple industries
- 🤖 **AI Roadmaps**: Personalized learning paths via Google Gemini
- 💼 **Real Jobs**: Live job data from Google, Microsoft, Apple & 1000+ companies
- 📊 **Progress Tracking**: Complete learning and career progression analytics
- 🔐 **Secure Auth**: JWT + Google OAuth authentication
- 📱 **Responsive**: Modern UI optimized for all devices

---

## 🏗️ **Technology Stack**

### **Frontend**
- **React 19** with Vite for lightning-fast development
- **Tailwind CSS** for modern, responsive design
- **Framer Motion** for smooth animations
- **React Router** for seamless navigation
- **Axios** for API communication

### **Backend**
- **Node.js + Express** for robust API server
- **MongoDB + Mongoose** for flexible data storage
- **JWT Authentication** with Google OAuth integration
- **Express Validator** for input validation
- **Helmet + CORS** for security

### **AI & External Services**
- **Google Gemini AI** for personalized roadmap generation
- **JSearch API** for real-time job data
- **Google OAuth** for social authentication

### **Performance & Security**
- **Sub-50ms API responses** with optimized queries
- **Rate limiting** and security headers
- **Input validation** and sanitization
- **Production-ready** architecture

---

## 🚀 **Quick Start**

### **Prerequisites**
- Node.js 18+
- MongoDB 6.0+
- Git

### **Installation**

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/skill-career-mapper.git
cd skill-career-mapper
```

2. **Install dependencies**
```bash
npm run install-all
```

3. **Environment Setup**

Create `backend/.env`:
```env
# Database
MONGODB_URI=mongodb://localhost:27017/skill-career-mapper

# Authentication
JWT_SECRET=your-super-secret-jwt-key
GOOGLE_CLIENT_ID=your-google-oauth-client-id

# AI Service
GEMINI_API_KEY=your-google-gemini-api-key

# Job Search
JSEARCH_API_KEY=your-jsearch-api-key
JSEARCH_API_HOST=jsearch.p.rapidapi.com

# Server
PORT=3001
NODE_ENV=development
```

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:3001/api
VITE_GOOGLE_CLIENT_ID=your-google-oauth-client-id
```

4. **Seed the database**
```bash
npm run seed:all
```

5. **Start development servers**
```bash
npm run dev
```

6. **Open your browser**
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

---

## 📊 **Project Structure**

```
skill-career-mapper/
├── 📁 backend/                 # Node.js API Server
│   ├── 📁 config/             # Database configuration
│   ├── 📁 middleware/         # Auth, validation, security
│   ├── 📁 models/             # MongoDB schemas
│   ├── 📁 routes/             # API endpoints
│   ├── 📁 services/           # External API integrations
│   └── 📄 server.js           # Express server setup
├── 📁 frontend/               # React Application
│   ├── 📁 src/
│   │   ├── 📁 components/     # Reusable UI components
│   │   ├── 📁 pages/          # Application pages
│   │   ├── 📁 hooks/          # Custom React hooks
│   │   └── 📁 services/       # API client
│   └── 📄 package.json
├── 📁 database/               # Database seeds and utilities
├── 📁 docs/                   # Documentation
├── 📄 PROJECT_DOCUMENTATION.md # Complete project overview
└── 📄 README.md               # This file
```

---

## 🎯 **Core Features Deep Dive**

### **1. 🎯 Skill Assessment System**
- **121+ Skills** across technology, business, creative industries
- **Interactive Selection** with search and filtering
- **Proficiency Levels** (Beginner, Intermediate, Advanced)
- **Real-time Validation** and recommendations

### **2. 🎯 Career Discovery Engine**
- **35+ Career Paths** with detailed requirements
- **Smart Matching** showing percentage compatibility
- **Salary Information** by experience level
- **Visual Skill Gap Analysis**

### **3. 🤖 AI-Powered Learning Roadmaps**
- **Google Gemini Integration** for personalized content
- **Custom Learning Paths** based on individual skill gaps
- **Week-by-week Curriculum** with resources and milestones
- **Progress Tracking** with completion analytics

### **4. 💼 Real Job Integration**
- **JSearch API** with live job data
- **Major Companies** (Google, Microsoft, Apple, 1000+)
- **Advanced Filtering** (location, salary, remote, experience)
- **80% Skill Match Requirement** for applications
- **Direct Application Links** to job boards

### **5. 📊 Professional Dashboard**
- **Progress Analytics** with visual charts
- **Career Recommendations** based on skills
- **Achievement System** with milestones
- **Goal Setting** and tracking

---

## 🔒 **Security Features**

- ✅ **JWT Authentication** with secure token handling
- ✅ **Google OAuth** integration for social login
- ✅ **Password Encryption** using bcrypt
- ✅ **Input Validation** on all endpoints
- ✅ **Rate Limiting** to prevent abuse
- ✅ **Security Headers** via Helmet.js
- ✅ **CORS Configuration** for secure cross-origin requests

---

## 📈 **Performance Metrics**

- ⚡ **API Response Time**: 27-35ms average
- ⚡ **Database Queries**: <50ms with indexing
- ⚡ **Frontend Load**: <2 seconds
- ⚡ **Bundle Size**: Optimized with code splitting
- ⚡ **Mobile Performance**: 90+ Lighthouse score

---

## 🚀 **Deployment**

### **Production Deployment Options**

#### **Option 1: Vercel + Railway**
```bash
# Frontend (Vercel)
cd frontend
vercel --prod

# Backend (Railway)
cd backend
railway login
railway init
railway up
```

#### **Option 2: Netlify + Render**
```bash
# Frontend (Netlify)
cd frontend
npm run build
# Deploy dist/ folder to Netlify

# Backend (Render)
# Connect GitHub repo to Render
# Set environment variables
# Deploy automatically
```

#### **Option 3: Full AWS/GCP/Azure**
- **Frontend**: S3 + CloudFront / GCS + CDN
- **Backend**: EC2 / Compute Engine / App Service
- **Database**: MongoDB Atlas (recommended)

### **Environment Variables for Production**
```env
# Backend Production
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/production
JWT_SECRET=super-secure-production-secret
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com

# Frontend Production
VITE_API_URL=https://your-backend-domain.com/api
```

---

## 🧪 **Testing**

### **Run Tests**
```bash
# Backend API tests
cd backend
npm test

# Frontend component tests
cd frontend
npm test

# End-to-end tests
npm run test:e2e
```

### **Manual Testing Checklist**
- [ ] User registration and login
- [ ] Skill assessment flow
- [ ] Career discovery and matching
- [ ] AI roadmap generation
- [ ] Job search and application
- [ ] Progress tracking
- [ ] Mobile responsiveness

---

## 📚 **API Documentation**

### **Authentication Endpoints**
```
POST /api/auth/register     # User registration
POST /api/auth/login        # User login
POST /api/auth/google       # Google OAuth
GET  /api/auth/me          # Get current user
```

### **Core Feature Endpoints**
```
GET    /api/skills              # Get all skills
POST   /api/skills/user         # Update user skills
GET    /api/careers             # Get all careers
GET    /api/careers/:id         # Get career details
POST   /api/roadmaps/generate   # Generate AI roadmap
GET    /api/roadmaps/my-roadmaps # Get user roadmaps
POST   /api/job-applications/search # Search jobs
```

---

## 🤝 **Contributing**

We welcome contributions! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### **Development Workflow**
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🎉 **Acknowledgments**

- **Google Gemini AI** for powering personalized roadmaps
- **JSearch API** for providing real job data
- **MongoDB** for flexible data storage
- **React Team** for the amazing frontend framework
- **Open Source Community** for incredible tools and libraries

---

## 📞 **Support & Contact**

- **Documentation**: [Full Project Documentation](PROJECT_DOCUMENTATION.md)
- **Issues**: [GitHub Issues](https://github.com/yourusername/skill-career-mapper/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/skill-career-mapper/discussions)

---

## 🌟 **Star This Repository**

If this project helped you or you find it interesting, please give it a ⭐! It helps others discover the project.

---

**Built with ❤️ by [Your Name]**

*Transforming careers through AI-powered skill development*