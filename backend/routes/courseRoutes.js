const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/courses
router.get('/', protect, async (req, res) => {
  try {
    const { departmentId, semesterNumber, facultyId, search } = req.query;
    const filter = {};
    if (departmentId) filter.departmentId = departmentId;
    if (semesterNumber) filter.semesterNumber = Number(semesterNumber);
    if (facultyId) filter.facultyId = facultyId;
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ courseCode: regex }, { courseName: regex }];
    }

    // If faculty requests their own courses via ?mine=true
    if (req.query.mine === 'true' && req.user.role === 'Faculty' && req.user.profileRef) {
      filter.facultyId = req.user.profileRef;
    }

    const courses = await Course.find(filter)
      .populate('departmentId', 'departmentCode departmentName')
      .populate('facultyId', 'facultyCode firstName lastName email designation')
      .sort({ courseCode: 1 })
      .lean();

    const enrollmentCounts = await Enrollment.aggregate([
      { $group: { _id: '$courseId', count: { $sum: 1 } } }
    ]);
    const countMap = new Map(enrollmentCounts.map((e) => [String(e._id), e.count]));

    const enriched = courses.map((c) => ({
      ...c,
      enrolledCount: countMap.get(String(c._id)) || 0
    }));

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/courses/:id/students (Enrolled students for a course)
router.get('/:id/students', protect, async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ courseId: req.params.id })
      .populate({
        path: 'studentId',
        populate: [
          { path: 'departmentId', select: 'departmentCode departmentName' },
          { path: 'currentSemesterId', select: 'semesterName semesterNumber' }
        ]
      })
      .populate('semesterId', 'semesterName semesterNumber')
      .lean();

    res.json(enrollments.filter((e) => e.studentId));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/courses
router.post('/', protect, authorize('Admin'), async (req, res) => {
  try {
    const payload = { ...req.body };
    if (typeof payload.syllabusModules === 'string') {
      payload.syllabusModules = payload.syllabusModules.split(',').map((s) => s.trim()).filter(Boolean);
    }
    const course = await Course.create(payload);
    const populated = await Course.findById(course._id)
      .populate('departmentId', 'departmentCode departmentName')
      .populate('facultyId', 'facultyCode firstName lastName email');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/courses/:id
router.put('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const payload = { ...req.body };
    if (typeof payload.syllabusModules === 'string') {
      payload.syllabusModules = payload.syllabusModules.split(',').map((s) => s.trim()).filter(Boolean);
    }
    const updated = await Course.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    })
      .populate('departmentId', 'departmentCode departmentName')
      .populate('facultyId', 'facultyCode firstName lastName email');

    if (!updated) return res.status(404).json({ message: 'Course not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/courses/:id
router.delete('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    await Enrollment.deleteMany({ courseId: course._id });
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/courses/:id/enroll (Enroll a student into a course)
router.post('/:id/enroll', protect, authorize('Admin', 'Faculty'), async (req, res) => {
  try {
    const { studentId, semesterId } = req.body;
    const enrollment = await Enrollment.create({
      studentId,
      courseId: req.params.id,
      semesterId,
      status: 'Enrolled'
    });
    res.status(201).json(enrollment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/courses/enrollments/:enrollmentId
router.delete('/enrollments/:enrollmentId', protect, authorize('Admin'), async (req, res) => {
  try {
    const deleted = await Enrollment.findByIdAndDelete(req.params.enrollmentId);
    if (!deleted) return res.status(404).json({ message: 'Enrollment not found' });
    res.json({ message: 'Enrollment removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
