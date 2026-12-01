const express = require('express');
const bcrypt = require('bcryptjs');
const Faculty = require('../models/Faculty');
const Course = require('../models/Course');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/faculty
router.get('/', protect, async (req, res) => {
  try {
    const { departmentId, search } = req.query;
    const filter = {};
    if (departmentId) filter.departmentId = departmentId;
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { firstName: regex },
        { lastName: regex },
        { facultyCode: regex },
        { email: regex }
      ];
    }

    const facultyList = await Faculty.find(filter)
      .populate('departmentId', 'departmentCode departmentName')
      .sort({ facultyCode: 1 })
      .lean();

    const courses = await Course.find().select('courseCode courseName credits facultyId semesterNumber').lean();
    const courseMap = new Map();
    courses.forEach((c) => {
      const fid = String(c.facultyId);
      if (!courseMap.has(fid)) courseMap.set(fid, []);
      courseMap.get(fid).push(c);
    });

    const enriched = facultyList.map((f) => ({
      ...f,
      assignedCourses: courseMap.get(String(f._id)) || []
    }));

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/faculty
router.post('/', protect, authorize('Admin'), async (req, res) => {
  try {
    const { facultyCode, firstName, lastName, email, phone, departmentId, designation, specialization, experienceYears, createAccount, password } = req.body;

    const faculty = await Faculty.create({
      facultyCode,
      firstName,
      lastName,
      email: email.toLowerCase(),
      phone,
      departmentId,
      designation,
      specialization: Array.isArray(specialization)
        ? specialization
        : typeof specialization === 'string'
        ? specialization.split(',').map((s) => s.trim()).filter(Boolean)
        : [],
      experienceYears: Number(experienceYears) || 1
    });

    if (createAccount) {
      const passwordHash = await bcrypt.hash(password || 'faculty123', 10);
      const username = facultyCode.toLowerCase();
      const user = await User.create({
        username,
        email: email.toLowerCase(),
        passwordHash,
        role: 'Faculty',
        status: 'Active',
        profileRef: faculty._id
      });
      faculty.userId = user._id;
      await faculty.save();
    }

    const populated = await Faculty.findById(faculty._id).populate('departmentId', 'departmentCode departmentName');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/faculty/:id
router.put('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const payload = { ...req.body };
    if (typeof payload.specialization === 'string') {
      payload.specialization = payload.specialization.split(',').map((s) => s.trim()).filter(Boolean);
    }

    const updated = await Faculty.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    }).populate('departmentId', 'departmentCode departmentName');

    if (!updated) return res.status(404).json({ message: 'Faculty member not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/faculty/:id
router.delete('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const faculty = await Faculty.findByIdAndDelete(req.params.id);
    if (!faculty) return res.status(404).json({ message: 'Faculty member not found' });
    if (faculty.userId) {
      await User.findByIdAndDelete(faculty.userId);
    }
    res.json({ message: 'Faculty member deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
