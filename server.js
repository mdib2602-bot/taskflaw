require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
app.use(express.json());
app.use(cors());

const PORT = 3000;

let verificationCodes = {};
let resetTokens = {};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_EMAIL || 'your-email@gmail.com',
    pass: process.env.GMAIL_PASSWORD || 'your-app-password'
  }
});

app.post('/send-verification-code', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
  const codeExpiry = Date.now() + 600000;

  verificationCodes[email] = { code: verificationCode, expiry: codeExpiry };

  const mailOptions = {
    from: process.env.GMAIL_EMAIL || 'your-email@gmail.com',
    to: email,
    subject: 'TaskFlow — Password Reset Verification Code',
    html: `
      <h2>Password Reset Verification</h2>
      <p>Your verification code is:</p>
      <h1 style="color: #0D7C6B; letter-spacing: 5px; font-size: 32px;">${verificationCode}</h1>
      <p>This code expires in 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    res.json({ success: true, message: 'Verification code sent!' });
  } catch (error) {
    console.error('Email error:', error);
    res.status(500).json({ error: 'Failed to send code' });
  }
});

app.post('/verify-code', (req, res) => {
  const { email, code } = req.body;

  if (!verificationCodes[email]) {
    return res.status(400).json({ error: 'No verification code sent for this email' });
  }

  if (verificationCodes[email].expiry < Date.now()) {
    delete verificationCodes[email];
    return res.status(400).json({ error: 'Verification code expired. Request a new one.' });
  }

  if (verificationCodes[email].code !== code.toString()) {
    return res.status(400).json({ error: 'Invalid verification code' });
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  resetTokens[email] = { token: resetToken, expiry: Date.now() + 3600000 };
  delete verificationCodes[email];

  res.json({ success: true, token: resetToken });
});

app.post('/update-password', (req, res) => {
  const { email, token, newPassword } = req.body;

  if (!resetTokens[email] || resetTokens[email].token !== token) {
    return res.status(400).json({ error: 'Invalid token' });
  }

  if (resetTokens[email].expiry < Date.now()) {
    delete resetTokens[email];
    return res.status(400).json({ error: 'Token expired' });
  }

  delete resetTokens[email];
  res.json({ success: true, message: 'Password would be updated in a real database' });
});

app.listen(PORT, () => {
  console.log(`TaskFlow server running on http://localhost:${PORT}`);
  console.log('Email verification security enabled! ✓');
});
