const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Department = require('../models/Department');
const Semester = require('../models/Semester');
const { protect, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

const generateToken = (user) =>
  jwt.sign({ userId: user._id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ message: 'Please provide username/email and password' });
    }

    const normalized = identifier.trim().toLowerCase();
    const user = await User.findOne({
      $or: [{ email: normalized }, { username: identifier.trim() }]
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.status !== 'Active') {
      return res.status(403).json({ message: 'Account is currently inactive or suspended' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    user.lastLogin = new Date();
    await user.save();

    let profile = null;
    if (user.role === 'Student' && user.profileRef) {
      profile = await Student.findById(user.profileRef)
        .populate('departmentId', 'departmentCode departmentName')
        .populate('currentSemesterId', 'semesterName semesterNumber academicYear');
    } else if (user.role === 'Faculty' && user.profileRef) {
      profile = await Faculty.findById(user.profileRef)
        .populate('departmentId', 'departmentCode departmentName');
    }

    res.json({
      token: generateToken(user),
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        profileRef: user.profileRef,
        profile
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password, role, firstName, lastName, departmentId, currentSemesterId, studentRoll, facultyCode, phone } = req.body;

    if (!username || !email || !password || !role) {
      return res.status(400).json({ message: 'Username, email, password, and role are required' });
    }

    const existing = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
    if (existing) {
      return res.status(409).json({ message: 'User with this email or username already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    let profileRef = null;

    const user = await User.create({
      username,
      email: email.toLowerCase(),
      passwordHash,
      role,
      status: 'Active'
    });

    if (role === 'Student' && firstName && lastName) {
      const fallbackDept = departmentId || (await Department.findOne())?._id;
      const fallbackSem = currentSemesterId || (await Semester.findOne({ isActive: true }))?._id || (await Semester.findOne())?._id;
      const roll = studentRoll || `STU${new Date().getFullYear()}${Math.floor(100 + Math.random() * 900)}`;

      const student = await Student.create({
        userId: user._id,
        studentRoll: roll,
        firstName,
        lastName,
        email: email.toLowerCase(),
        phone: phone || '',
        departmentId: fallbackDept,
        currentSemesterId: fallbackSem,
        enrollmentYear: new Date().getFullYear(),
        gender: req.body.gender || 'Male'
      });
      profileRef = student._id;
      user.profileRef = profileRef;
      await user.save();
    } else if (role === 'Faculty' && firstName && lastName) {
      const fallbackDept = departmentId || (await Department.findOne())?._id;
      const code = facultyCode || `FAC${Math.floor(200 + Math.random() * 800)}`;

      const faculty = await Faculty.create({
        userId: user._id,
        facultyCode: code,
        firstName,
        lastName,
        email: email.toLowerCase(),
        phone: phone || '',
        departmentId: fallbackDept,
        designation: req.body.designation || 'Assistant Professor'
      });
      profileRef = faculty._id;
      user.profileRef = profileRef;
      await user.save();
    }

    res.status(201).json({
      token: generateToken(user),
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        profileRef
      }
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    let profile = null;
    if (req.user.role === 'Student' && req.user.profileRef) {
      profile = await Student.findById(req.user.profileRef)
        .populate('departmentId', 'departmentCode departmentName')
        .populate('currentSemesterId', 'semesterName semesterNumber academicYear');
    } else if (req.user.role === 'Faculty' && req.user.profileRef) {
      profile = await Faculty.findById(req.user.profileRef)
        .populate('departmentId', 'departmentCode departmentName');
    }

    res.json({
      user: {
        _id: req.user._id,
        username: req.user.username,
        email: req.user.email,
        role: req.user.role,
        profileRef: req.user.profileRef,
        profile
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
