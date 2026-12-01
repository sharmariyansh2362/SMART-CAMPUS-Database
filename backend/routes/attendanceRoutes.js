const express = require('express');
const mongoose = require('mongoose');
const Attendance = require('../models/Attendance');
const Enrollment = require('../models/Enrollment');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// GET /api/attendance (Logs filtered by courseId, date, studentId)
router.get('/', protect, async (req, res) => {
  try {
    const { courseId, date, studentId } = req.query;
    const filter = {};
    if (courseId) filter.courseId = courseId;
    if (studentId) filter.studentId = studentId;
    if (date) {
      const start = new Date(date);
      start.setUTCHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setUTCHours(23, 59, 59, 999);
      filter.attendanceDate = { $gte: start, $lte: end };
    }

    const records = await Attendance.find(filter)
      .populate('studentId', 'studentRoll firstName lastName email')
      .populate('courseId', 'courseCode courseName')
      .populate('markedByFacultyId', 'firstName lastName facultyCode')
      .sort({ attendanceDate: -1 })
      .lean();

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/attendance/bulk (Mark or update daily attendance for enrolled students in a course)
router.post('/bulk', protect, authorize('Admin', 'Faculty'), async (req, res) => {
  try {
    const { courseId, attendanceDate, entries } = req.body;
    if (!courseId || !attendanceDate || !Array.isArray(entries)) {
      return res.status(400).json({ message: 'courseId, attendanceDate, and entries[] are required' });
    }

    const normalizedDate = new Date(attendanceDate);
    normalizedDate.setUTCHours(0, 0, 0, 0);

    const markedByFacultyId = req.user.role === 'Faculty' ? req.user.profileRef : req.body.markedByFacultyId || null;

    const ops = entries.map((entry) => ({
      updateOne: {
        filter: {
          studentId: new mongoose.Types.ObjectId(entry.studentId),
          courseId: new mongoose.Types.ObjectId(courseId),
          attendanceDate: normalizedDate
        },
        update: {
          $set: {
            status: entry.status || 'Present',
            remarks: entry.remarks || '',
            markedByFacultyId
          }
        },
        upsert: true
      }
    }));

    const result = await Attendance.bulkWrite(ops);
    res.json({
      message: 'Attendance saved successfully',
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      upsertedCount: result.upsertedCount
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// GET /api/attendance/summary (Course & student-wise attendance percentages + defaulters)
router.get('/summary', protect, async (req, res) => {
  try {
    const { courseId, departmentId, defaultersOnly } = req.query;

    const matchStage = {};
    if (courseId) matchStage.courseId = new mongoose.Types.ObjectId(courseId);

    const pipeline = [
      ...(Object.keys(matchStage).length ? [{ $match: matchStage }] : []),
      {
        $group: {
          _id: { studentId: '$studentId', courseId: '$courseId' },
          totalSessionsHeld: { $sum: 1 },
          sessionsAttended: {
            $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] }
          }
        }
      },
      {
        $project: {
          studentId: '$_id.studentId',
          courseId: '$_id.courseId',
          totalSessionsHeld: 1,
          sessionsAttended: 1,
          attendancePercentage: {
            $round: [
              { $multiply: [{ $divide: ['$sessionsAttended', '$totalSessionsHeld'] }, 100] },
              2
            ]
          }
        }
      },
      {
        $lookup: {
          from: 'Students',
          localField: 'studentId',
          foreignField: '_id',
          as: 'student'
        }
      },
      { $unwind: '$student' },
      {
        $lookup: {
          from: 'Departments',
          localField: 'student.departmentId',
          foreignField: '_id',
          as: 'dept'
        }
      },
      { $unwind: '$dept' },
      {
        $lookup: {
          from: 'Courses',
          localField: 'courseId',
          foreignField: '_id',
          as: 'course'
        }
      },
      { $unwind: '$course' },
      ...(departmentId
        ? [{ $match: { 'student.departmentId': new mongoose.Types.ObjectId(departmentId) } }]
        : []),
      ...(defaultersOnly === 'true'
        ? [{ $match: { attendancePercentage: { $lt: 75 } } }]
        : []),
      {
        $project: {
          _id: 0,
          studentId: '$student._id',
          studentRoll: '$student.studentRoll',
          studentName: { $concat: ['$student.firstName', ' ', '$student.lastName'] },
          email: '$student.email',
          departmentCode: '$dept.departmentCode',
          courseId: '$course._id',
          courseCode: '$course.courseCode',
          courseName: '$course.courseName',
          totalSessionsHeld: 1,
          sessionsAttended: 1,
          attendancePercentage: 1,
          isDefaulter: { $lt: ['$attendancePercentage', 75] }
        }
      },
      { $sort: { attendancePercentage: 1, studentRoll: 1 } }
    ];

    const summary = await Attendance.aggregate(pipeline);
    res.json(summary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
