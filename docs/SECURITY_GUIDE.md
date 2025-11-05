# Security Guide

## Environment Variables Security

### Required Environment Variables

**Never commit these to version control:**

```bash
# Authentication & Security
JWT_SECRET=your_super_secure_jwt_secret_key_here_min_32_chars
BCRYPT_SALT_ROUNDS=12

# Database
MONGODB_URI=mongodb://localhost:27017/skill-career-mapper
MONGODB_URI_PROD=mongodb+srv://username:password@cluster.mongodb.net/skill-career-mapper

# API Keys
OPENAI_API_KEY=sk-your-openai-api-key-here
GEMINI_API_KEY=your-gemini-api-key-here
LINKEDIN_API_KEY=your-linkedin-api-key-here
```

### Security Best Practices

1. **JWT Secret Generation**
```bash
# Generate a secure JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

2. **Password Security**
- Minimum 6 characters
- Must contain uppercase, lowercase, and number
- Bcrypt with 12 salt rounds

3. **Rate Limiting**
- Auth endpoints: 5 attempts per 15 minutes
- API endpoints: 100 requests per 15 minutes  
- AI endpoints: 10 requests per hour

4. **Input Validation**
- All user inputs are validated
- SQL injection prevention
- XSS protection with helmet

5. **CORS Configuration**
- Specific origins only
- No wildcard (*) in production

## Production Security Checklist

- [ ] All environment variables set
- [ ] JWT secret is 32+ characters
- [ ] Database has authentication enabled
- [ ] HTTPS enabled
- [ ] Rate limiting configured
- [ ] Input validation on all endpoints
- [ ] Error messages don't leak sensitive info
- [ ] Logging configured (no sensitive data)
- [ ] Dependencies updated (npm audit)

## API Key Security

### OpenAI API Key
- Store in environment variables only
- Monitor usage in OpenAI dashboard
- Set usage limits
- Rotate keys regularly

### Database Security
- Use MongoDB Atlas with authentication
- Whitelist specific IP addresses
- Enable audit logging
- Regular backups

## Monitoring & Alerts

Set up monitoring for:
- Failed authentication attempts
- Rate limit violations
- Unusual API usage patterns
- Database connection issues
- Error rates

## Emergency Response

If security breach suspected:
1. Rotate all API keys immediately
2. Change JWT secret (invalidates all tokens)
3. Check logs for suspicious activity
4. Update passwords
5. Notify users if data compromised