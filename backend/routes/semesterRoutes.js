const express = require('express');
const Semester = require('../models/Semester');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/semesters
router.get('/', async (req, res) => {
  try {
    const semesters = await Semester.find().sort({ academicYear: -1, semesterNumber: 1 });
    res.json(semesters);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/semesters
router.post('/', protect, authorize('Admin'), async (req, res) => {
  try {
    const semester = await Semester.create(req.body);
    res.status(201).json(semester);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/semesters/:id
router.put('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const semester = await Semester.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!semester) return res.status(404).json({ message: 'Semester not found' });
    res.json(semester);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/semesters/:id
router.delete('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const semester = await Semester.findByIdAndDelete(req.params.id);
    if (!semester) return res.status(404).json({ message: 'Semester not found' });
    res.json({ message: 'Semester deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
