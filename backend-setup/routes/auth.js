const express = require('express');
const bcrypt = require('bcryptjs');
const { User } = require('../models');
const { generateToken } = require('../middleware/auth');
const router = express.Router();

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    console.log('Login attempt:', req.body);
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    
    const user = await User.findOne({ where: { email } });
    console.log('User found:', user ? 'Yes' : 'No');
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const isPasswordValid = await bcrypt.compare(password, user.password);
    console.log('Password valid:', isPasswordValid);
    
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // Generate JWT token
    const token = generateToken(user);
    
    // Remove password from response
    const userResponse = { ...user.toJSON() };
    delete userResponse.password;
    
    console.log('Login successful for:', email);
    res.json({ 
      data: userResponse, 
      token, 
      message: 'Login successful' 
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Register endpoint
router.post('/register', async (req, res) => {
  try {
    const { email, password, full_name, company, role } = req.body;
    
    // Check if user exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const user = await User.create({
      email,
      password: hashedPassword,
      full_name,
      company: company || '',
      role: role || 'user'
    });
    
    // Generate JWT token
    const token = generateToken(user);
    
    // Remove password from response
    const userResponse = { ...user.toJSON() };
    delete userResponse.password;
    
    res.status(201).json({ 
      data: userResponse, 
      token, 
      message: 'User created successfully' 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Forgot password - request reset
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    
    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Don't reveal if user exists or not for security
      return res.json({ 
        message: 'If the email exists in our system, you will receive a password reset PIN.' 
      });
    }
    
    // Generate a 6-digit PIN
    const resetPin = Math.floor(100000 + Math.random() * 900000).toString();
    const resetExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    
    // Update user with reset PIN and expiry
    await user.update({
      reset_pin: resetPin,
      reset_pin_expires: resetExpires
    });
    
    console.log(`Password reset PIN for ${email}: ${resetPin}`);
    // TODO: In production, send this PIN via email or SMS
    
    res.json({ 
      message: 'If the email exists in our system, you will receive a password reset PIN.',
      // For development only - remove in production
      ...(process.env.NODE_ENV === 'development' ? { pin: resetPin } : {})
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reset password with PIN
router.post('/reset-password', async (req, res) => {
  try {
    const { email, pin, newPassword } = req.body;
    
    if (!email || !pin || !newPassword) {
      return res.status(400).json({ error: 'Email, PIN, and new password are required' });
    }
    
    const user = await User.findOne({ 
      where: { 
        email,
        reset_pin: pin,
        reset_pin_expires: {
          [require('sequelize').Op.gt]: new Date()
        }
      } 
    });
    
    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired PIN' });
    }
    
    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    // Update password and clear reset fields
    await user.update({
      password: hashedPassword,
      reset_pin: null,
      reset_pin_expires: null
    });
    
    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
