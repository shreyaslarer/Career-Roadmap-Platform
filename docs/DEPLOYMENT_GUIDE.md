# Deployment Guide

## Prerequisites
- Node.js 16+
- MongoDB Atlas account
- OpenAI API key
- Vercel account (for frontend)
- Render/Heroku account (for backend)

## Environment Variables

### Backend (.env)
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/skill-career-mapper
JWT_SECRET=your_super_secret_jwt_key
OPENAI_API_KEY=sk-your-openai-api-key
GEMINI_API_KEY=your-gemini-api-key
LINKEDIN_API_KEY=your-linkedin-api-key
INTERNSHALA_API_KEY=your-internshala-api-key
NODE_ENV=production
```

### Frontend (.env)
```
REACT_APP_API_URL=https://your-backend-url.com
```

## Local Development

1. **Clone and Install**
```bash
git clone <your-repo>
cd skill-career-mapper
npm run install-all
```

2. **Setup Environment**
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your values
```

3. **Seed Database**
```bash
node database/seed.js
```

4. **Start Development**
```bash
npm run dev
```

## Production Deployment

### Backend (Render/Heroku)

1. **Create new web service**
2. **Connect GitHub repo**
3. **Set environment variables**
4. **Deploy**

Build Command: `npm install`
Start Command: `node backend/server.js`

### Frontend (Vercel)

1. **Connect GitHub repo**
2. **Set build settings:**
   - Framework: Create React App
   - Root Directory: `frontend`
   - Build Command: `npm run build`
   - Output Directory: `build`
3. **Set environment variables**
4. **Deploy**

### Database (MongoDB Atlas)

1. **Create cluster**
2. **Setup database user**
3. **Whitelist IP addresses**
4. **Get connection string**

## Post-Deployment

1. **Test all endpoints**
2. **Verify AI integration**
3. **Check job API connections**
4. **Monitor logs**

## Scaling Considerations

- Use Redis for session management
- Implement rate limiting
- Add CDN for static assets
- Setup monitoring (Sentry, LogRocket)
- Database indexing for performance