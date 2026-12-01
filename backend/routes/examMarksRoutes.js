const express = require('express');
const mongoose = require('mongoose');
const Examination = require('../models/Examination');
const Marks = require('../models/Marks');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/exams
router.get('/exams', protect, async (req, res) => {
  try {
    const { courseId, semesterId } = req.query;
    const filter = {};
    if (courseId) filter.courseId = courseId;
    if (semesterId) filter.semesterId = semesterId;

    const exams = await Examination.find(filter)
      .populate({
        path: 'courseId',
        select: 'courseCode courseName credits facultyId departmentId',
        populate: { path: 'facultyId', select: 'firstName lastName facultyCode' }
      })
      .populate('semesterId', 'semesterName semesterNumber academicYear')
      .sort({ examDate: -1 })
      .lean();

    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/exams
router.post('/exams', protect, authorize('Admin', 'Faculty'), async (req, res) => {
  try {
    const maxInternal = Number(req.body.maxInternalMarks ?? 40);
    const maxExternal = Number(req.body.maxExternalMarks ?? 60);
    const exam = await Examination.create({
      ...req.body,
      maxInternalMarks: maxInternal,
      maxExternalMarks: maxExternal,
      totalMaxMarks: maxInternal + maxExternal
    });
    const populated = await Examination.findById(exam._id)
      .populate('courseId', 'courseCode courseName')
      .populate('semesterId', 'semesterName semesterNumber');
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/exams/:id
router.delete('/exams/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const exam = await Examination.findByIdAndDelete(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Examination not found' });
    await Marks.deleteMany({ examId: exam._id });
    res.json({ message: 'Examination and linked marks deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/marks
router.get('/marks', protect, async (req, res) => {
  try {
    const { examId, courseId, studentId } = req.query;
    const filter = {};
    if (examId) filter.examId = examId;
    if (courseId) filter.courseId = courseId;
    if (studentId) filter.studentId = studentId;

    if (req.user.role === 'Student' && req.user.profileRef) {
      filter.studentId = req.user.profileRef;
    }

    const marks = await Marks.find(filter)
      .populate('studentId', 'studentRoll firstName lastName email')
      .populate('courseId', 'courseCode courseName credits')
      .populate('examId', 'examName examType examDate maxInternalMarks maxExternalMarks totalMaxMarks')
      .sort({ totalMarks: -1 })
      .lean();

    res.json(marks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/marks/upsert (Enter or update marks for a student in an exam)
router.post('/marks/upsert', protect, authorize('Admin', 'Faculty'), async (req, res) => {
  try {
    const { examId, studentId, courseId, internalMarks, externalMarks, isAbsent, comments } = req.body;

    const computed = Marks.computeGradeDetails({
      internalMarks,
      externalMarks,
      isAbsent: Boolean(isAbsent)
    });

    const record = await Marks.findOneAndUpdate(
      {
        examId: new mongoose.Types.ObjectId(examId),
        studentId: new mongoose.Types.ObjectId(studentId)
      },
      {
        $set: {
          courseId: new mongoose.Types.ObjectId(courseId),
          internalMarks: Number(internalMarks) || 0,
          externalMarks: Number(externalMarks) || 0,
          totalMarks: computed.totalMarks,
          grade: computed.grade,
          gradePoint: computed.gradePoint,
          status: computed.status,
          comments: comments || '',
          evaluationDate: new Date()
        }
      },
      { upsert: true, new: true, runValidators: true }
    )
      .populate('studentId', 'studentRoll firstName lastName')
      .populate('courseId', 'courseCode courseName')
      .populate('examId', 'examName examType');

    res.json(record);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
