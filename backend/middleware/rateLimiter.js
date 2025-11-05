const rateLimit = require('express-rate-limit');

// Create rate limiter middleware
const createRateLimiter = (windowMs, max, message) => {
  return rateLimit({
    windowMs: windowMs || parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    max: max || parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, // limit each IP to 100 requests per windowMs
    message: message || {
      error: 'Too many requests from this IP, please try again later.'
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  });
};

// Different rate limits for different endpoints
const authLimiter = createRateLimiter(
  5 * 60 * 1000, // 5 minutes
  20, // 20 attempts per window (more reasonable for development)
  { error: 'Too many authentication attempts, please try again in a few minutes.' }
);

const apiLimiter = createRateLimiter(
  15 * 60 * 1000, // 15 minutes
  100, // 100 requests per window
  { error: 'Too many API requests, please try again later.' }
);

const aiLimiter = createRateLimiter(
  60 * 60 * 1000, // 1 hour
  10, // 10 AI requests per hour
  { error: 'Too many AI requests, please try again later.' }
);

module.exports = {
  authLimiter,
  apiLimiter,
  aiLimiter,
  createRateLimiter
};