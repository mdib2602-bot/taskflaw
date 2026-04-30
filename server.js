const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);



const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const connectDB = require('./config/db');
const User = require('./models/User');
const Task = require('./models/Task');

// Configuration
const PORT = 5001;
const JWT_SECRET = 'supersecretkey123';
const MONGO_URI = 'mongodb+srv://mado69:Kyliedoyou69@cluster0.gdfaoqj.mongodb.net/taskflow?retryWrites=true&w=majority';
const GMAIL_EMAIL = 'mdeeb5347@gmail.com';
const GMAIL_PASSWORD = 'nbflzdhsoumtrgjf';

// Connect to MongoDB
connectDB(MONGO_URI);

const app = express();
app.use(express.json());
app.use(cors());

const authMiddleware = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Access denied' });
  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid token' });
  }
};

let verificationCodes = {};
let resetTokens = {};

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: GMAIL_EMAIL,
    pass: GMAIL_PASSWORD
  }
});

app.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, phone, password: hashedPassword });
    await user.save();
    
    const token = jwt.sign({ id: user._id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid email or password' });
    
    const validPass = await bcrypt.compare(password, user.password);
    if (!validPass) return res.status(400).json({ error: 'Invalid email or password' });
    
    const token = jwt.sign({ id: user._id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/send-verification-code', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
  } catch (error) {
    console.error('Database error:', error);
    return res.status(500).json({ error: 'Server error' });
  }

  const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
  const codeExpiry = Date.now() + 600000;

  verificationCodes[email] = { code: verificationCode, expiry: codeExpiry };

  const mailOptions = {
    from: GMAIL_EMAIL,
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

app.post('/verify-code', async (req, res) => {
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
  
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    user.resetToken = resetToken;
    user.resetTokenExpiry = Date.now() + 3600000;
    await user.save();
    
    delete verificationCodes[email];
    res.json({ success: true, token: resetToken });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/update-password', async (req, res) => {
  const { email, token, newPassword } = req.body;

  try {
    const user = await User.findOne({ 
      email, 
      resetToken: token, 
      resetTokenExpiry: { $gt: Date.now() } 
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// --- TASK ROUTES ---
app.get('/tasks', authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
    // Convert _id to id for frontend compatibility
    const formattedTasks = tasks.map(t => {
      const obj = t.toObject();
      obj.id = obj._id.toString();
      return obj;
    });
    res.json(formattedTasks);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/tasks', authMiddleware, async (req, res) => {
  try {
    const task = new Task({ ...req.body, user: req.user.id });
    await task.save();
    const obj = task.toObject();
    obj.id = obj._id.toString();
    res.json(obj);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/tasks/:id', authMiddleware, async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    );
    if (!task) return res.status(404).json({ error: 'Task not found' });
    const obj = task.toObject();
    obj.id = obj._id.toString();
    res.json(obj);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.delete('/tasks/:id', authMiddleware, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.listen(PORT, () => {
  console.log(`TaskFlow server running on http://localhost:${PORT}`);
  console.log('Email verification security enabled! ✓');
});
