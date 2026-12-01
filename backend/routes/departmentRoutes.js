const express = require('express');
const Department = require('../models/Department');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Course = require('../models/Course');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/departments (Public for registration dropdown or authenticated)
router.get('/', async (req, res) => {
  try {
    const departments = await Department.aggregate([
      {
        $lookup: {
          from: 'Students',
          localField: '_id',
          foreignField: 'departmentId',
          as: 'students'
        }
      },
      {
        $lookup: {
          from: 'Faculty',
          localField: '_id',
          foreignField: 'departmentId',
          as: 'faculty'
        }
      },
      {
        $lookup: {
          from: 'Courses',
          localField: '_id',
          foreignField: 'departmentId',
          as: 'courses'
        }
      },
      {
        $project: {
          departmentCode: 1,
          departmentName: 1,
          hodName: 1,
          establishedYear: 1,
          contactEmail: 1,
          totalStudents: { $size: '$students' },
          totalFaculty: { $size: '$faculty' },
          totalCourses: { $size: '$courses' }
        }
      },
      { $sort: { departmentCode: 1 } }
    ]);
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/departments
router.post('/', protect, authorize('Admin'), async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    res.status(201).json(dept);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/departments/:id
router.put('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/departments/:id
router.delete('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const [stuCount, facCount, crsCount] = await Promise.all([
      Student.countDocuments({ departmentId: req.params.id }),
      Faculty.countDocuments({ departmentId: req.params.id }),
      Course.countDocuments({ departmentId: req.params.id })
    ]);

    if (stuCount > 0 || facCount > 0 || crsCount > 0) {
      return res.status(400).json({
        message: 'Cannot delete department with linked students, faculty, or courses'
      });
    }

    const dept = await Department.findByIdAndDelete(req.params.id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
