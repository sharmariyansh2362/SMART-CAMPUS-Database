const express = require('express');
const bcrypt = require('bcryptjs');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/students
router.get('/', protect, async (req, res) => {
  try {
    const { departmentId, semesterId, search, page = 1, limit = 50 } = req.query;
    const filter = {};
    if (departmentId) filter.departmentId = departmentId;
    if (semesterId) filter.currentSemesterId = semesterId;
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { studentRoll: regex },
        { firstName: regex },
        { lastName: regex },
        { email: regex }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [students, total] = await Promise.all([
      Student.find(filter)
        .populate('departmentId', 'departmentCode departmentName')
        .populate('currentSemesterId', 'semesterName semesterNumber academicYear')
        .sort({ studentRoll: 1 })
        .skip(skip)
        .limit(Number(limit))
        .lean(),
      Student.countDocuments(filter)
    ]);

    res.json({
      students,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/students/:id/overview (Profile, enrolled courses, attendance %, marks, SGPA)
router.get('/:id/overview', protect, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('departmentId', 'departmentCode departmentName hodName')
      .populate('currentSemesterId', 'semesterName semesterNumber academicYear')
      .lean();

    if (!student) return res.status(404).json({ message: 'Student not found' });

    const [enrollments, attendanceRecords, marksRecords] = await Promise.all([
      Enrollment.find({ studentId: student._id })
        .populate({
          path: 'courseId',
          populate: { path: 'facultyId', select: 'firstName lastName facultyCode' }
        })
        .populate('semesterId', 'semesterName semesterNumber')
        .lean(),
      Attendance.find({ studentId: student._id }).populate('courseId', 'courseCode courseName').lean(),
      Marks.find({ studentId: student._id })
        .populate('courseId', 'courseCode courseName credits')
        .populate('examId', 'examName examType examDate')
        .lean()
    ]);

    // Course-wise attendance summary
    const attByCourse = {};
    attendanceRecords.forEach((rec) => {
      if (!rec.courseId) return;
      const cid = String(rec.courseId._id);
      if (!attByCourse[cid]) {
        attByCourse[cid] = {
          courseId: cid,
          courseCode: rec.courseId.courseCode,
          courseName: rec.courseId.courseName,
          totalClasses: 0,
          attendedClasses: 0
        };
      }
      attByCourse[cid].totalClasses += 1;
      if (rec.status === 'Present' || rec.status === 'Late') {
        attByCourse[cid].attendedClasses += 1;
      }
    });

    const attendanceSummary = Object.values(attByCourse).map((item) => ({
      ...item,
      percentage: item.totalClasses ? Number(((item.attendedClasses / item.totalClasses) * 100).toFixed(2)) : 0
    }));

    const totalSessions = attendanceRecords.length;
    const totalAttended = attendanceRecords.filter((r) => r.status === 'Present' || r.status === 'Late').length;
    const overallAttendance = totalSessions ? Number(((totalAttended / totalSessions) * 100).toFixed(2)) : 0;

    // Academic performance summary
    const evaluated = marksRecords.length;
    const avgMarks = evaluated
      ? Number((marksRecords.reduce((acc, m) => acc + m.totalMarks, 0) / evaluated).toFixed(2))
      : 0;
    const sgpa = evaluated
      ? Number((marksRecords.reduce((acc, m) => acc + m.gradePoint, 0) / evaluated).toFixed(2))
      : 0;
    const backlogs = marksRecords.filter((m) => m.status === 'Fail').length;

    res.json({
      student,
      enrollments,
      attendanceSummary,
      overallAttendance,
      marksRecords,
      academicSummary: {
        evaluatedPapers: evaluated,
        avgMarks,
        sgpa,
        backlogs,
        standing:
          backlogs === 0 && sgpa >= 9
            ? 'Outstanding / High Honors'
            : backlogs === 0
            ? 'First Class / Good Standing'
            : backlogs <= 2
            ? 'Promoted with Backlog'
            : 'Academic Defaulter'
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/students
router.post('/', protect, authorize('Admin'), async (req, res) => {
  try {
    const { createAccount, password, ...studentPayload } = req.body;
    const student = await Student.create({
      ...studentPayload,
      email: studentPayload.email.toLowerCase()
    });

    if (createAccount) {
      const passwordHash = await bcrypt.hash(password || 'student123', 10);
      const user = await User.create({
        username: student.studentRoll.toLowerCase(),
        email: student.email,
        passwordHash,
        role: 'Student',
        status: 'Active',
        profileRef: student._id
      });
      student.userId = user._id;
      await student.save();
    }

    const populated = await Student.findById(student._id)
      .populate('departmentId', 'departmentCode departmentName')
      .populate('currentSemesterId', 'semesterName semesterNumber academicYear');

    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PUT /api/students/:id
router.put('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const updated = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    })
      .populate('departmentId', 'departmentCode departmentName')
      .populate('currentSemesterId', 'semesterName semesterNumber academicYear');

    if (!updated) return res.status(404).json({ message: 'Student not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE /api/students/:id
router.delete('/:id', protect, authorize('Admin'), async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    await Promise.all([
      Enrollment.deleteMany({ studentId: student._id }),
      Attendance.deleteMany({ studentId: student._id }),
      Marks.deleteMany({ studentId: student._id }),
      student.userId ? User.findByIdAndDelete(student.userId) : Promise.resolve()
    ]);
    res.json({ message: 'Student and linked records deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
