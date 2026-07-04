import express from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import User from '../models/User.js';
import { generateToken } from '../utils/jwtUtils.js';
import { sendWelcome, sendOTP } from '../utils/emailService.js';

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, username, password, role } = req.body;

    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = new User({ name, username, password: hashedPassword, role });
    const saved = await user.save();

    // Send welcome email — fully non-blocking, fire and forget
    setImmediate(() => sendWelcome(username, name));

    res.status(201).json({
      id: saved._id,
      username: saved.username,
      name: saved.name,
      role: saved.role,
      isVerified: saved.isVerified
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: 'Please verify your account first' });
    }

    const token = generateToken(user.username, user.role);
    res.json(token);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/send-otp?username=...
router.post('/send-otp', async (req, res) => {
  try {
    const { username } = req.query;
    const user = await User.findOne({ username });

    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'User already verified' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = Date.now() + 15 * 60 * 1000;

    user.verifyOTP = otp;
    user.otpExpiredAt = expiry;
    await user.save();

    console.log("⚡ [DEVELOPMENT ONLY] Generated Verification OTP for", username, ":", otp);

    // Respond immediately — send email in background so SMTP timeout never blocks user
    res.json({ message: 'OTP sent' });
    setImmediate(() => sendOTP(username, otp));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/verify-otp?username=...&otp=...
router.post('/verify-otp', async (req, res) => {
  try {
    const { username, otp } = req.query;
    const user = await User.findOne({ username });

    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'Already verified' });
    if (!user.verifyOTP) return res.status(400).json({ message: 'No OTP generated' });
    if (user.otpExpiredAt < Date.now()) return res.status(400).json({ message: 'OTP expired' });
    if (user.verifyOTP !== otp) return res.status(400).json({ message: 'Invalid OTP' });

    user.isVerified = true;
    user.verifyOTP = null;
    user.otpExpiredAt = 0;
    await user.save();

    res.json({ message: 'User verified successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/send-reset-otp?username=...
router.post('/send-reset-otp', async (req, res) => {
  try {
    const { username } = req.query;
    const user = await User.findOne({ username });

    if (!user) return res.status(404).json({ message: 'User not found' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = Date.now() + 15 * 60 * 1000;

    user.resetOTP = otp;
    user.resetOTPExpireAt = expiry;
    await user.save();

    console.log("⚡ [DEVELOPMENT ONLY] Generated Verification OTP for", username, ":", otp);

    // Respond immediately, send email in background
    res.json({ message: 'Reset OTP sent' });
    setImmediate(() => sendOTP(username, otp));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { username, OTP, newpassword } = req.body;
    const user = await User.findOne({ username });

    if (!user) return res.status(404).json({ message: 'User not found' });
    if (!user.resetOTP || user.resetOTP !== OTP) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    if (user.resetOTPExpireAt < Date.now()) {
      return res.status(400).json({ message: 'OTP expired' });
    }

    user.password = await bcrypt.hash(newpassword, 12);
    user.resetOTP = null;
    user.resetOTPExpireAt = 0;
    await user.save();

    res.json({ message: 'Password reset successful' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
