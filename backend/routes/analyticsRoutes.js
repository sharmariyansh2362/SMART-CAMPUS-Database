const express = require('express');
const mongoose = require('mongoose');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const Course = require('../models/Course');
const Department = require('../models/Department');
const Semester = require('../models/Semester');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/analytics/dashboard (Live KPIs + Chart datasets from MongoDB)
router.get('/dashboard', protect, async (req, res) => {
  try {
    const [
      totalStudents,
      totalFaculty,
      totalCourses,
      totalDepartments,
      activeSemesters,
      attendanceStats,
      marksStats,
      courseAvgMarks,
      semesterPerformance,
      deptDistribution,
      attendanceBuckets
    ] = await Promise.all([
      Student.countDocuments(),
      Faculty.countDocuments(),
      Course.countDocuments(),
      Department.countDocuments(),
      Semester.countDocuments({ isActive: true }),
      Attendance.aggregate([
        {
          $group: {
            _id: null,
            totalLogs: { $sum: 1 },
            presentLogs: {
              $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] }
            }
          }
        }
      ]),
      Marks.aggregate([
        {
          $group: {
            _id: null,
            totalEvaluations: { $sum: 1 },
            passedCount: { $sum: { $cond: [{ $eq: ['$status', 'Pass'] }, 1, 0] } },
            failedCount: { $sum: { $cond: [{ $eq: ['$status', 'Fail'] }, 1, 0] } },
            absentCount: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } },
            avgTotalMarks: { $avg: '$totalMarks' }
          }
        }
      ]),
      // Chart 1: Course-wise average marks
      Marks.aggregate([
        {
          $group: {
            _id: '$courseId',
            avgMarks: { $avg: '$totalMarks' },
            highestMarks: { $max: '$totalMarks' },
            lowestMarks: { $min: '$totalMarks' },
            evaluated: { $sum: 1 }
          }
        },
        {
          $lookup: { from: 'Courses', localField: '_id', foreignField: '_id', as: 'course' }
        },
        { $unwind: '$course' },
        {
          $project: {
            _id: 0,
            courseCode: '$course.courseCode',
            courseName: '$course.courseName',
            avgMarks: { $round: ['$avgMarks', 2] },
            highestMarks: 1,
            lowestMarks: 1,
            evaluated: 1
          }
        },
        { $sort: { courseCode: 1 } }
      ]),
      // Chart 2: Semester-wise performance
      Marks.aggregate([
        { $lookup: { from: 'Examinations', localField: 'examId', foreignField: '_id', as: 'exam' } },
        { $unwind: '$exam' },
        {
          $group: {
            _id: '$exam.semesterId',
            avgMarks: { $avg: '$totalMarks' },
            avgGradePoint: { $avg: '$gradePoint' },
            totalPapers: { $sum: 1 },
            passedPapers: { $sum: { $cond: [{ $eq: ['$status', 'Pass'] }, 1, 0] } }
          }
        },
        { $lookup: { from: 'Semesters', localField: '_id', foreignField: '_id', as: 'semester' } },
        { $unwind: '$semester' },
        {
          $project: {
            _id: 0,
            semesterName: '$semester.semesterName',
            semesterNumber: '$semester.semesterNumber',
            avgMarks: { $round: ['$avgMarks', 2] },
            avgGradePoint: { $round: ['$avgGradePoint', 2] },
            passPercentage: {
              $round: [{ $multiply: [{ $divide: ['$passedPapers', '$totalPapers'] }, 100] }, 2]
            }
          }
        },
        { $sort: { semesterNumber: 1 } }
      ]),
      // Department student count
      Department.aggregate([
        { $lookup: { from: 'Students', localField: '_id', foreignField: 'departmentId', as: 'students' } },
        {
          $project: {
            _id: 0,
            departmentCode: 1,
            departmentName: 1,
            studentCount: { $size: '$students' }
          }
        },
        { $sort: { studentCount: -1 } }
      ]),
      // Chart 3: Attendance analysis breakdown (Eligible >=75% vs Warning 65-74% vs Defaulter <65%)
      Attendance.aggregate([
        {
          $group: {
            _id: '$studentId',
            total: { $sum: 1 },
            attended: { $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] } }
          }
        },
        {
          $project: {
            pct: { $multiply: [{ $divide: ['$attended', '$total'] }, 100] }
          }
        },
        {
          $group: {
            _id: {
              $switch: {
                branches: [
                  { case: { $gte: ['$pct', 85] }, then: 'Excellent (85-100%)' },
                  { case: { $gte: ['$pct', 75] }, then: 'Eligible (75-84%)' },
                  { case: { $gte: ['$pct', 60] }, then: 'Warning (60-74%)' }
                ],
                default: 'Critical Defaulter (<60%)'
              }
            },
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    const att = attendanceStats[0] || { totalLogs: 0, presentLogs: 0 };
    const averageAttendance = att.totalLogs ? Number(((att.presentLogs / att.totalLogs) * 100).toFixed(2)) : 0;

    const mrk = marksStats[0] || { totalEvaluations: 0, passedCount: 0, failedCount: 0, absentCount: 0, avgTotalMarks: 0 };
    const overallPassPercentage = mrk.totalEvaluations
      ? Number(((mrk.passedCount / mrk.totalEvaluations) * 100).toFixed(2))
      : 0;

    res.json({
      kpis: {
        totalStudents,
        totalFaculty,
        totalCourses,
        totalDepartments,
        activeSemesters,
        averageAttendance,
        overallPassPercentage
      },
      charts: {
        semesterPerformance,
        courseAvgMarks,
        attendanceBuckets,
        passVsFail: {
          passed: mrk.passedCount,
          failed: mrk.failedCount + mrk.absentCount
        },
        deptDistribution
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/analytics/reports/:reportKey — Executes the exact 10 Capstone Aggregation Pipelines
router.get('/reports/:reportKey', protect, async (req, res) => {
  try {
    const { reportKey } = req.params;
    const { departmentCode = 'CSE' } = req.query;

    switch (reportKey) {
      case 'students-by-department': {
        const data = await Student.aggregate([
          { $lookup: { from: 'Departments', localField: 'departmentId', foreignField: '_id', as: 'dept' } },
          { $unwind: '$dept' },
          ...(departmentCode !== 'ALL' ? [{ $match: { 'dept.departmentCode': departmentCode } }] : []),
          { $lookup: { from: 'Semesters', localField: 'currentSemesterId', foreignField: '_id', as: 'sem' } },
          { $unwind: '$sem' },
          {
            $project: {
              _id: 0,
              studentRoll: 1,
              fullName: { $concat: ['$firstName', ' ', '$lastName'] },
              email: 1,
              phone: 1,
              department: '$dept.departmentCode',
              departmentName: '$dept.departmentName',
              currentSemester: '$sem.semesterName',
              enrollmentYear: 1,
              city: '$address.city'
            }
          },
          { $sort: { studentRoll: 1 } }
        ]);
        return res.json({ title: `Students in Department (${departmentCode})`, data });
      }

      case 'attendance-defaulters': {
        const data = await Attendance.aggregate([
          {
            $group: {
              _id: { studentId: '$studentId', courseId: '$courseId' },
              totalSessionsHeld: { $sum: 1 },
              sessionsAttended: { $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] } }
            }
          },
          {
            $project: {
              studentId: '$_id.studentId',
              courseId: '$_id.courseId',
              totalSessionsHeld: 1,
              sessionsAttended: 1,
              attendancePercentage: {
                $round: [{ $multiply: [{ $divide: ['$sessionsAttended', '$totalSessionsHeld'] }, 100] }, 2]
              }
            }
          },
          { $match: { attendancePercentage: { $lt: 75 } } },
          { $lookup: { from: 'Students', localField: 'studentId', foreignField: '_id', as: 'student' } },
          { $unwind: '$student' },
          { $lookup: { from: 'Courses', localField: 'courseId', foreignField: '_id', as: 'course' } },
          { $unwind: '$course' },
          {
            $project: {
              _id: 0,
              studentRoll: '$student.studentRoll',
              studentName: { $concat: ['$student.firstName', ' ', '$student.lastName'] },
              studentEmail: '$student.email',
              courseCode: '$course.courseCode',
              courseName: '$course.courseName',
              totalSessionsHeld: 1,
              sessionsAttended: 1,
              attendancePercentage: 1,
              status: { $literal: 'Defaulter (<75%)' }
            }
          },
          { $sort: { attendancePercentage: 1 } }
        ]);
        return res.json({ title: 'Students with Attendance Below 75%', data });
      }

      case 'top-10-students': {
        const data = await Marks.aggregate([
          {
            $group: {
              _id: '$studentId',
              evaluatedPapers: { $sum: 1 },
              grandTotalMarks: { $sum: '$totalMarks' },
              averagePercentage: { $avg: '$totalMarks' },
              calculatedCGPA: { $avg: '$gradePoint' },
              failedCount: { $sum: { $cond: [{ $eq: ['$status', 'Fail'] }, 1, 0] } }
            }
          },
          { $match: { failedCount: 0 } },
          { $lookup: { from: 'Students', localField: '_id', foreignField: '_id', as: 'student' } },
          { $unwind: '$student' },
          { $lookup: { from: 'Departments', localField: 'student.departmentId', foreignField: '_id', as: 'dept' } },
          { $unwind: '$dept' },
          {
            $project: {
              _id: 0,
              studentRoll: '$student.studentRoll',
              studentName: { $concat: ['$student.firstName', ' ', '$student.lastName'] },
              department: '$dept.departmentCode',
              evaluatedPapers: 1,
              grandTotalMarks: 1,
              averagePercentage: { $round: ['$averagePercentage', 2] },
              calculatedCGPA: { $round: ['$calculatedCGPA', 2] },
              academicStanding: { $literal: 'Honors Candidate' }
            }
          },
          { $sort: { calculatedCGPA: -1, grandTotalMarks: -1 } },
          { $limit: 10 }
        ]);
        return res.json({ title: 'Top 10 Students Based on Marks & CGPA', data });
      }

      case 'course-average-marks': {
        const data = await Marks.aggregate([
          {
            $group: {
              _id: '$courseId',
              studentsEvaluated: { $sum: 1 },
              avgInternalMarks: { $avg: '$internalMarks' },
              avgExternalMarks: { $avg: '$externalMarks' },
              avgTotalMarks: { $avg: '$totalMarks' },
              highestScore: { $max: '$totalMarks' },
              lowestScore: { $min: '$totalMarks' }
            }
          },
          { $lookup: { from: 'Courses', localField: '_id', foreignField: '_id', as: 'course' } },
          { $unwind: '$course' },
          { $lookup: { from: 'Departments', localField: 'course.departmentId', foreignField: '_id', as: 'dept' } },
          { $unwind: '$dept' },
          {
            $project: {
              _id: 0,
              courseCode: '$course.courseCode',
              courseName: '$course.courseName',
              credits: '$course.credits',
              department: '$dept.departmentCode',
              studentsEvaluated: 1,
              avgInternalMarks: { $round: ['$avgInternalMarks', 2] },
              avgExternalMarks: { $round: ['$avgExternalMarks', 2] },
              avgTotalMarks: { $round: ['$avgTotalMarks', 2] },
              highestScore: 1,
              lowestScore: 1
            }
          },
          { $sort: { avgTotalMarks: -1 } }
        ]);
        return res.json({ title: 'Average Marks in Each Course', data });
      }

      case 'semester-pass-percentage': {
        const data = await Marks.aggregate([
          { $lookup: { from: 'Examinations', localField: 'examId', foreignField: '_id', as: 'exam' } },
          { $unwind: '$exam' },
          {
            $group: {
              _id: '$exam.semesterId',
              totalEvaluations: { $sum: 1 },
              passedEvaluations: { $sum: { $cond: [{ $eq: ['$status', 'Pass'] }, 1, 0] } },
              failedEvaluations: { $sum: { $cond: [{ $eq: ['$status', 'Fail'] }, 1, 0] } }
            }
          },
          { $lookup: { from: 'Semesters', localField: '_id', foreignField: '_id', as: 'semester' } },
          { $unwind: '$semester' },
          {
            $project: {
              _id: 0,
              semesterName: '$semester.semesterName',
              academicYear: '$semester.academicYear',
              totalEvaluations: 1,
              passedEvaluations: 1,
              failedEvaluations: 1,
              passPercentage: {
                $round: [{ $multiply: [{ $divide: ['$passedEvaluations', '$totalEvaluations'] }, 100] }, 2]
              }
            }
          },
          { $sort: { semesterName: 1 } }
        ]);
        return res.json({ title: 'Semester-Wise Pass Percentage', data });
      }

      case 'failed-students': {
        const data = await Marks.aggregate([
          { $match: { $or: [{ status: 'Fail' }, { grade: 'F' }, { grade: 'AB' }] } },
          { $lookup: { from: 'Students', localField: 'studentId', foreignField: '_id', as: 'student' } },
          { $unwind: '$student' },
          { $lookup: { from: 'Courses', localField: 'courseId', foreignField: '_id', as: 'course' } },
          { $unwind: '$course' },
          { $lookup: { from: 'Examinations', localField: 'examId', foreignField: '_id', as: 'exam' } },
          { $unwind: '$exam' },
          {
            $project: {
              _id: 0,
              studentRoll: '$student.studentRoll',
              studentName: { $concat: ['$student.firstName', ' ', '$student.lastName'] },
              studentEmail: '$student.email',
              courseCode: '$course.courseCode',
              courseName: '$course.courseName',
              examName: '$exam.examName',
              internalMarks: 1,
              externalMarks: 1,
              totalMarks: 1,
              grade: 1,
              status: 1,
              comments: 1
            }
          },
          { $sort: { studentRoll: 1, courseCode: 1 } }
        ]);
        return res.json({ title: 'Students Who Failed in Any Subject', data });
      }

      case 'faculty-assigned-courses': {
        const data = await Faculty.aggregate([
          { $lookup: { from: 'Courses', localField: '_id', foreignField: 'facultyId', as: 'assignedCourses' } },
          { $lookup: { from: 'Departments', localField: 'departmentId', foreignField: '_id', as: 'dept' } },
          { $unwind: '$dept' },
          {
            $project: {
              _id: 0,
              facultyCode: 1,
              facultyName: { $concat: ['$firstName', ' ', '$lastName'] },
              email: 1,
              designation: 1,
              department: '$dept.departmentName',
              totalAssignedCourses: { $size: '$assignedCourses' },
              coursesList: {
                $reduce: {
                  input: '$assignedCourses',
                  initialValue: '',
                  in: {
                    $cond: [
                      { $eq: ['$$value', ''] },
                      { $concat: ['$$this.courseCode', ' - ', '$$this.courseName'] },
                      { $concat: ['$$value', ', ', '$$this.courseCode', ' - ', '$$this.courseName'] }
                    ]
                  }
                }
              }
            }
          },
          { $sort: { totalAssignedCourses: -1, facultyCode: 1 } }
        ]);
        return res.json({ title: 'Faculty-Wise Assigned Courses', data });
      }

      case 'course-enrollment-count': {
        const data = await Course.aggregate([
          { $lookup: { from: 'Enrollments', localField: '_id', foreignField: 'courseId', as: 'enrollments' } },
          { $lookup: { from: 'Departments', localField: 'departmentId', foreignField: '_id', as: 'dept' } },
          { $unwind: '$dept' },
          { $lookup: { from: 'Faculty', localField: 'facultyId', foreignField: '_id', as: 'instructor' } },
          { $unwind: '$instructor' },
          {
            $project: {
              _id: 0,
              courseCode: 1,
              courseName: 1,
              credits: 1,
              department: '$dept.departmentCode',
              instructorName: { $concat: ['$instructor.firstName', ' ', '$instructor.lastName'] },
              totalEnrolledStudents: { $size: '$enrollments' }
            }
          },
          { $sort: { totalEnrolledStudents: -1, courseCode: 1 } }
        ]);
        return res.json({ title: 'Course-Wise Student Enrollment', data });
      }

      case 'department-student-count': {
        const data = await Department.aggregate([
          { $lookup: { from: 'Students', localField: '_id', foreignField: 'departmentId', as: 'students' } },
          { $lookup: { from: 'Faculty', localField: '_id', foreignField: 'departmentId', as: 'faculty' } },
          { $lookup: { from: 'Courses', localField: '_id', foreignField: 'departmentId', as: 'courses' } },
          {
            $project: {
              _id: 0,
              departmentCode: 1,
              departmentName: 1,
              hodName: 1,
              totalStudents: { $size: '$students' },
              totalFaculty: { $size: '$faculty' },
              totalCoursesOffered: { $size: '$courses' }
            }
          },
          { $sort: { totalStudents: -1 } }
        ]);
        return res.json({ title: 'Department-Wise Student Count & Resources', data });
      }

      case 'overall-student-performance': {
        const data = await Student.aggregate([
          { $lookup: { from: 'Marks', localField: '_id', foreignField: 'studentId', as: 'marksList' } },
          { $match: { 'marksList.0': { $exists: true } } },
          { $lookup: { from: 'Departments', localField: 'departmentId', foreignField: '_id', as: 'dept' } },
          { $unwind: '$dept' },
          { $lookup: { from: 'Semesters', localField: 'currentSemesterId', foreignField: '_id', as: 'sem' } },
          { $unwind: '$sem' },
          {
            $project: {
              _id: 0,
              studentRoll: 1,
              studentName: { $concat: ['$firstName', ' ', '$lastName'] },
              department: '$dept.departmentCode',
              currentSemester: '$sem.semesterName',
              totalEvaluatedPapers: { $size: '$marksList' },
              overallAverageMarks: { $round: [{ $avg: '$marksList.totalMarks' }, 2] },
              calculatedSGPA: { $round: [{ $avg: '$marksList.gradePoint' }, 2] },
              totalBacklogs: {
                $sum: {
                  $map: {
                    input: '$marksList',
                    as: 'm',
                    in: { $cond: [{ $eq: ['$$m.status', 'Fail'] }, 1, 0] }
                  }
                }
              }
            }
          },
          {
            $addFields: {
              academicStanding: {
                $switch: {
                  branches: [
                    { case: { $and: [{ $eq: ['$totalBacklogs', 0] }, { $gte: ['$calculatedSGPA', 9.0] }] }, then: 'Outstanding / High Honors' },
                    { case: { $eq: ['$totalBacklogs', 0] }, then: 'First Class / Good Standing' },
                    { case: { $lte: ['$totalBacklogs', 2] }, then: 'Promoted with Backlog (Remedial Needed)' }
                  ],
                  default: 'Academic Defaulter / Critical Intervention'
                }
              }
            }
          },
          { $sort: { calculatedSGPA: -1, studentRoll: 1 } }
        ]);
        return res.json({ title: 'Student-Wise Overall Academic Performance (SGPA)', data });
      }

      default:
        return res.status(404).json({ message: 'Unknown report key' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
