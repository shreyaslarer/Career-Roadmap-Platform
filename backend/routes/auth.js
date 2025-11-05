const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { authLimiter } = require('../middleware/rateLimiter');
const { validateRegistration, validateLogin, validateGoogleLogin } = require('../middleware/validation');
const { OAuth2Client } = require('google-auth-library');
const router = express.Router();

// Apply rate limiting to auth routes
router.use(authLimiter);

// Register
router.post('/register', validateRegistration, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    console.log('Registration attempt for:', { name, email }); // Debug log
    
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('User already exists:', email); // Debug log
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Hash password
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    console.log('Creating user with hashed password...'); // Debug log
    
    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword
    });
    
    await user.save();
    console.log('User created successfully:', email); // Debug log
    
    // Generate JWT
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    
    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login
router.post('/login', validateLogin, async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('Login attempt for email:', email); // Debug log
    
    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      console.log('User not found for email:', email); // Debug log
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    console.log('User found, checking password...'); // Debug log
    
    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log('Password does not match for user:', email); // Debug log
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    console.log('Login successful for user:', email); // Debug log
    
    // Generate JWT
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
    
    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Google OAuth login
router.post('/google', validateGoogleLogin, async (req, res) => {
  try {
    const { idToken } = req.body;
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

    let ticket;
    try {
      ticket = await client.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
    } catch (e) {
      return res.status(401).json({ message: 'Invalid Google token' });
    }

    const payload = ticket.getPayload();
    const googleId = payload.sub;
    const email = payload.email;
    const name = payload.name || (email ? email.split('@')[0] : 'User');
    const picture = payload.picture;
    const emailVerified = payload.email_verified ?? true;

    let user = await User.findOne({ email });
    if (!user) {
      user = new User({
        name,
        email,
        provider: 'google',
        googleId,
        isEmailVerified: emailVerified,
        profile: { avatar: picture }
      });
      await user.save();
    } else {
      // Link googleId if not set and update profile picture/email verification
      let updated = false;
      if (!user.googleId) { user.googleId = googleId; updated = true; }
      if (picture && (!user.profile || !user.profile.avatar)) {
        user.profile = { ...(user.profile || {}), avatar: picture };
        updated = true;
      }
      if (!user.isEmailVerified && emailVerified) { user.isEmailVerified = true; updated = true; }
      if (updated) await user.save();
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.profile?.avatar
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;