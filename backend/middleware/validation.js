const { body, validationResult } = require('express-validator');

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User registration validation
const validateRegistration = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s]+$/)
    .withMessage('Name can only contain letters and spaces'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please enter a valid email address'),
  body('password')
    .isLength({ min: 6, max: 100 })
    .withMessage('Password must be between 6 and 100 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one uppercase letter, one lowercase letter, and one number'),
  handleValidationErrors
];

// User login validation
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

// Google login validation
const validateGoogleLogin = [
  body('idToken')
    .isString()
    .notEmpty()
    .withMessage('Google ID token is required'),
  handleValidationErrors
];

// Skills update validation
const validateSkills = [
  body('skills')
    .isArray()
    .withMessage('Skills must be an array'),
  body('skills.*.skillId')
    .isMongoId()
    .withMessage('Invalid skill ID'),
  body('skills.*.proficiency')
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Proficiency must be Beginner, Intermediate, or Advanced'),
  handleValidationErrors
];

// AI request validation
const validateAIRequest = [
  body('currentSkills')
    .isArray({ min: 1 })
    .withMessage('At least one current skill is required'),
  body('targetCareer')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Target career must be between 2 and 100 characters'),
  body('timeframe')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Timeframe must be less than 50 characters'),
  handleValidationErrors
];

module.exports = {
  validateRegistration,
  validateLogin,
  validateGoogleLogin,
  validateSkills,
  validateAIRequest,
  handleValidationErrors
};