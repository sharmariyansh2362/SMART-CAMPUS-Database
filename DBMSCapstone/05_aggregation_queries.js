/**
 * ==============================================================================
 * SMART CAMPUS ACADEMIC AND STUDENT PERFORMANCE MANAGEMENT SYSTEM
 * MongoDB 10 Capstone Aggregation Pipelines
 * ==============================================================================
 * Database: SmartCampusDB
 * Target: MongoDB 5.0+ (MongoDB Shell `mongosh` / MongoDB Compass)
 * 
 * Aggregation Stages Demonstrated:
 * - $match (Filtering documents)
 * - $lookup (Left Outer Join between collections)
 * - $unwind (Deconstructing array fields)
 * - $group (Aggregating metrics with $sum, $avg, $min, $max, $push)
 * - $project (Shaping and transforming output fields)
 * - $addFields (Enriching documents with calculated values)
 * - $sort (Ordering results)
 * - $limit (Restricting result set size)
 * - $cond / $switch (Conditional expressions)
 * - $round (Formatting decimal metrics)
 * ==============================================================================
 */

db = db.getSiblingDB("SmartCampusDB");

print("==================================================================");
print("Executing 10 Capstone Aggregation Queries: SmartCampusDB");
print("==================================================================");

// ------------------------------------------------------------------------------
// QUERY 1: All Students in a Particular Department (e.g., Computer Science & Engineering)
// Concepts: $lookup (Departments, Semesters), $unwind, $match, $project, $sort
// ------------------------------------------------------------------------------
print("\n==================================================================");
print("QUERY 1: All Students in CSE Department");
print("==================================================================");

const query1 = db.Students.aggregate([
    // Join with Departments collection
    {
        $lookup: {
            from: "Departments",
            localField: "departmentId",
            foreignField: "_id",
            as: "dept"
        }
    },
    { $unwind: "$dept" },
    // Filter for Department Code 'CSE'
    {
        $match: {
            "dept.departmentCode": "CSE"
        }
    },
    // Join with Semesters collection
    {
        $lookup: {
            from: "Semesters",
            localField: "currentSemesterId",
            foreignField: "_id",
            as: "sem"
        }
    },
    { $unwind: "$sem" },
    // Project clean output
    {
        $project: {
            _id: 0,
            studentRoll: 1,
            fullName: { $concat: ["$firstName", " ", "$lastName"] },
            email: 1,
            phone: 1,
            department: "$dept.departmentName",
            currentSemester: "$sem.semesterName",
            enrollmentYear: 1,
            city: "$address.city"
        }
    },
    { $sort: { studentRoll: 1 } }
]).toArray();

printjson(query1);


// ------------------------------------------------------------------------------
// QUERY 2: Students with Attendance Below 75% (Defaulters List)
// Concepts: $group (by student & course), $lookup (Students, Courses), $project, $match, $sort
// ------------------------------------------------------------------------------
print("\n==================================================================");
print("QUERY 2: Students with Attendance Below 75% (Defaulters List)");
print("==================================================================");

const query2 = db.Attendance.aggregate([
    // Group by student and course to calculate session metrics
    {
        $group: {
            _id: { studentId: "$studentId", courseId: "$courseId" },
            totalSessionsHeld: { $sum: 1 },
            sessionsAttended: {
                $sum: {
                    $cond: [
                        { $in: ["$status", ["Present", "Late"]] },
                        1,
                        0
                    ]
                }
            }
        }
    },
    // Calculate attendance percentage
    {
        $project: {
            studentId: "$_id.studentId",
            courseId: "$_id.courseId",
            totalSessionsHeld: 1,
            sessionsAttended: 1,
            attendancePercentage: {
                $round: [
                    {
                        $multiply: [
                            { $divide: ["$sessionsAttended", "$totalSessionsHeld"] },
                            100
                        ]
                    },
                    2
                ]
            }
        }
    },
    // Filter for defaulters (< 75%)
    {
        $match: {
            attendancePercentage: { $lt: 75.0 }
        }
    },
    // Lookup student details
    {
        $lookup: {
            from: "Students",
            localField: "studentId",
            foreignField: "_id",
            as: "student"
        }
    },
    { $unwind: "$student" },
    // Lookup course details
    {
        $lookup: {
            from: "Courses",
            localField: "courseId",
            foreignField: "_id",
            as: "course"
        }
    },
    { $unwind: "$course" },
    // Format presentation fields
    {
        $project: {
            _id: 0,
            studentRoll: "$student.studentRoll",
            studentName: { $concat: ["$student.firstName", " ", "$student.lastName"] },
            studentEmail: "$student.email",
            courseCode: "$course.courseCode",
            courseName: "$course.courseName",
            totalSessionsHeld: 1,
            sessionsAttended: 1,
            attendancePercentage: 1,
            status: { $literal: "Defaulter (<75%)" }
        }
    },
    { $sort: { attendancePercentage: 1 } }
]).toArray();

printjson(query2);


// ------------------------------------------------------------------------------
// QUERY 3: Top 10 Students Based on Marks and Performance Ranking
// Concepts: $match (cleared papers), $group, $lookup (Students, Departments), $sort, $limit
// ------------------------------------------------------------------------------
print("\n==================================================================");
print("QUERY 3: Top 10 Students Based on Marks");
print("==================================================================");

const query3 = db.Marks.aggregate([
    // Consider students with passing evaluations
    {
        $group: {
            _id: "$studentId",
            evaluatedPapers: { $sum: 1 },
            grandTotalMarks: { $sum: "$totalMarks" },
            averagePercentage: { $round: [{ $avg: "$totalMarks" }, 2] },
            calculatedCGPA: { $round: [{ $avg: "$gradePoint" }, 2] },
            failedCount: {
                $sum: { $cond: [{ $eq: ["$status", "Fail"] }, 1, 0] }
            }
        }
    },
    // Filter students with zero backlogs (All Clear)
    {
        $match: {
            failedCount: 0
        }
    },
    // Lookup student information
    {
        $lookup: {
            from: "Students",
            localField: "_id",
            foreignField: "_id",
            as: "student"
        }
    },
    { $unwind: "$student" },
    // Lookup department information
    {
        $lookup: {
            from: "Departments",
            localField: "student.departmentId",
            foreignField: "_id",
            as: "dept"
        }
    },
    { $unwind: "$dept" },
    // Project formatted view
    {
        $project: {
            _id: 0,
            studentRoll: "$student.studentRoll",
            studentName: { $concat: ["$student.firstName", " ", "$student.lastName"] },
            department: "$dept.departmentCode",
            evaluatedPapers: 1,
            grandTotalMarks: 1,
            averagePercentage: 1,
            calculatedCGPA: 1,
            academicStanding: { $literal: "Honors Candidate" }
        }
    },
    { $sort: { calculatedCGPA: -1, grandTotalMarks: -1 } },
    { $limit: 10 }
]).toArray();

printjson(query3);


// ------------------------------------------------------------------------------
// QUERY 4: Average Marks in Each Course
// Concepts: $group, $lookup (Courses, Departments), $project, $round, $sort
// ------------------------------------------------------------------------------
print("\n==================================================================");
print("QUERY 4: Average Marks in Each Course");
print("==================================================================");

const query4 = db.Marks.aggregate([
    {
        $group: {
            _id: "$courseId",
            studentsEvaluated: { $sum: 1 },
            avgInternalMarks: { $round: [{ $avg: "$internalMarks" }, 2] },
            avgExternalMarks: { $round: [{ $avg: "$externalMarks" }, 2] },
            avgTotalMarks: { $round: [{ $avg: "$totalMarks" }, 2] },
            highestScore: { $max: "$totalMarks" },
            lowestScore: { $min: "$totalMarks" }
        }
    },
    {
        $lookup: {
            from: "Courses",
            localField: "_id",
            foreignField: "_id",
            as: "course"
        }
    },
    { $unwind: "$course" },
    {
        $lookup: {
            from: "Departments",
            localField: "course.departmentId",
            foreignField: "_id",
            as: "dept"
        }
    },
    { $unwind: "$dept" },
    {
        $project: {
            _id: 0,
            courseCode: "$course.courseCode",
            courseName: "$course.courseName",
            credits: "$course.credits",
            department: "$dept.departmentCode",
            studentsEvaluated: 1,
            avgInternalMarks: 1,
            avgExternalMarks: 1,
            avgTotalMarks: 1,
            highestScore: 1,
            lowestScore: 1
        }
    },
    { $sort: { avgTotalMarks: -1 } }
]).toArray();

printjson(query4);


// ------------------------------------------------------------------------------
// QUERY 5: Semester-Wise Pass Percentage
// Concepts: $lookup (Examinations, Semesters), $unwind, $group, $cond, $multiply, $divide
// ------------------------------------------------------------------------------
print("\n==================================================================");
print("QUERY 5: Semester-Wise Pass Percentage");
print("==================================================================");

const query5 = db.Marks.aggregate([
    // Join with Examinations to get semesterId
    {
        $lookup: {
            from: "Examinations",
            localField: "examId",
            foreignField: "_id",
            as: "exam"
        }
    },
    { $unwind: "$exam" },
    // Group by semesterId
    {
        $group: {
            _id: "$exam.semesterId",
            totalEvaluations: { $sum: 1 },
            passedEvaluations: {
                $sum: { $cond: [{ $eq: ["$status", "Pass"] }, 1, 0] }
            },
            failedEvaluations: {
                $sum: { $cond: [{ $eq: ["$status", "Fail"] }, 1, 0] }
            }
        }
    },
    // Join with Semesters collection
    {
        $lookup: {
            from: "Semesters",
            localField: "_id",
            foreignField: "_id",
            as: "semester"
        }
    },
    { $unwind: "$semester" },
    // Compute pass rate
    {
        $project: {
            _id: 0,
            semesterName: "$semester.semesterName",
            academicYear: "$semester.academicYear",
            totalEvaluations: 1,
            passedEvaluations: 1,
            failedEvaluations: 1,
            passPercentage: {
                $round: [
                    {
                        $multiply: [
                            { $divide: ["$passedEvaluations", "$totalEvaluations"] },
                            100
                        ]
                    },
                    2
                ]
            }
        }
    },
    { $sort: { semesterName: 1 } }
]).toArray();

printjson(query5);


// ------------------------------------------------------------------------------
// QUERY 6: Students Who Failed in Any Subject (Defaulters / Remedial list)
// Concepts: $match (status == 'Fail'), $lookup (Students, Courses, Examinations), $project
// ------------------------------------------------------------------------------
print("\n==================================================================");
print("QUERY 6: Students Who Failed in Any Subject");
print("==================================================================");

const query6 = db.Marks.aggregate([
    // Filter for failed marks
    {
        $match: {
            $or: [
                { status: "Fail" },
                { grade: "F" },
                { grade: "AB" }
            ]
        }
    },
    // Lookup student details
    {
        $lookup: {
            from: "Students",
            localField: "studentId",
            foreignField: "_id",
            as: "student"
        }
    },
    { $unwind: "$student" },
    // Lookup course details
    {
        $lookup: {
            from: "Courses",
            localField: "courseId",
            foreignField: "_id",
            as: "course"
        }
    },
    { $unwind: "$course" },
    // Lookup exam details
    {
        $lookup: {
            from: "Examinations",
            localField: "examId",
            foreignField: "_id",
            as: "exam"
        }
    },
    { $unwind: "$exam" },
    // Project failure summary
    {
        $project: {
            _id: 0,
            studentRoll: "$student.studentRoll",
            studentName: { $concat: ["$student.firstName", " ", "$student.lastName"] },
            studentEmail: "$student.email",
            courseCode: "$course.courseCode",
            courseName: "$course.courseName",
            examName: "$exam.examName",
            internalMarks: 1,
            externalMarks: 1,
            totalMarks: 1,
            grade: 1,
            status: 1,
            comments: 1
        }
    },
    { $sort: { studentRoll: 1, courseCode: 1 } }
]).toArray();

printjson(query6);


// ------------------------------------------------------------------------------
// QUERY 7: Faculty-Wise Assigned Courses
// Concepts: $lookup (Courses from Faculty), $lookup (Departments), $project, $size
// ------------------------------------------------------------------------------
print("\n==================================================================");
print("QUERY 7: Faculty-Wise Assigned Courses");
print("==================================================================");

const query7 = db.Faculty.aggregate([
    // Join with Courses assigned to this faculty member
    {
        $lookup: {
            from: "Courses",
            localField: "_id",
            foreignField: "facultyId",
            as: "assignedCourses"
        }
    },
    // Join with Departments
    {
        $lookup: {
            from: "Departments",
            localField: "departmentId",
            foreignField: "_id",
            as: "dept"
        }
    },
    { $unwind: "$dept" },
    // Project faculty course list
    {
        $project: {
            _id: 0,
            facultyCode: 1,
            facultyName: { $concat: ["$firstName", " ", "$lastName"] },
            email: 1,
            designation: 1,
            department: "$dept.departmentName",
            totalAssignedCourses: { $size: "$assignedCourses" },
            courses: {
                $map: {
                    input: "$assignedCourses",
                    as: "c",
                    in: {
                        courseCode: "$$c.courseCode",
                        courseName: "$$c.courseName",
                        credits: "$$c.credits",
                        semester: "$$c.semesterNumber"
                    }
                }
            }
        }
    },
    { $sort: { totalAssignedCourses: -1, facultyCode: 1 } }
]).toArray();

printjson(query7);


// ------------------------------------------------------------------------------
// QUERY 8: Course-Wise Student Enrollment
// Concepts: $lookup (Enrollments), $lookup (Departments), $lookup (Faculty), $size
// ------------------------------------------------------------------------------
print("\n==================================================================");
print("QUERY 8: Course-Wise Student Enrollment");
print("==================================================================");

const query8 = db.Courses.aggregate([
    // Join with Enrollments
    {
        $lookup: {
            from: "Enrollments",
            localField: "_id",
            foreignField: "courseId",
            as: "enrollmentRecords"
        }
    },
    // Join with Department
    {
        $lookup: {
            from: "Departments",
            localField: "departmentId",
            foreignField: "_id",
            as: "dept"
        }
    },
    { $unwind: "$dept" },
    // Join with primary Faculty
    {
        $lookup: {
            from: "Faculty",
            localField: "facultyId",
            foreignField: "_id",
            as: "instructor"
        }
    },
    { $unwind: "$instructor" },
    // Project enrollment counts
    {
        $project: {
            _id: 0,
            courseCode: 1,
            courseName: 1,
            credits: 1,
            department: "$dept.departmentCode",
            instructorName: { $concat: ["$instructor.firstName", " ", "$instructor.lastName"] },
            totalEnrolledStudents: { $size: "$enrollmentRecords" }
        }
    },
    { $sort: { totalEnrolledStudents: -1, courseCode: 1 } }
]).toArray();

printjson(query8);


// ------------------------------------------------------------------------------
// QUERY 9: Department-Wise Student Count, Faculty, and Course Distribution
// Concepts: $lookup (Students, Faculty, Courses), $size, $project, $sort
// ------------------------------------------------------------------------------
print("\n==================================================================");
print("QUERY 9: Department-Wise Student Count & Academic Resources");
print("==================================================================");

const query9 = db.Departments.aggregate([
    // Join students in department
    {
        $lookup: {
            from: "Students",
            localField: "_id",
            foreignField: "departmentId",
            as: "students"
        }
    },
    // Join faculty in department
    {
        $lookup: {
            from: "Faculty",
            localField: "_id",
            foreignField: "departmentId",
            as: "faculty"
        }
    },
    // Join courses in department
    {
        $lookup: {
            from: "Courses",
            localField: "_id",
            foreignField: "departmentId",
            as: "courses"
        }
    },
    // Project aggregates
    {
        $project: {
            _id: 0,
            departmentCode: 1,
            departmentName: 1,
            hodName: 1,
            totalStudents: { $size: "$students" },
            totalFaculty: { $size: "$faculty" },
            totalCoursesOffered: { $size: "$courses" }
        }
    },
    { $sort: { totalStudents: -1 } }
]).toArray();

printjson(query9);


// ------------------------------------------------------------------------------
// QUERY 10: Student-Wise Overall Academic Performance (SGPA, Average, Standing)
// Concepts: $lookup (Marks, Departments, Semesters), $avg, $sum, $round, $switch
// ------------------------------------------------------------------------------
print("\n==================================================================");
print("QUERY 10: Student-Wise Overall Academic Performance (SGPA & Standing)");
print("==================================================================");

const query10 = db.Students.aggregate([
    // Join with Marks collection
    {
        $lookup: {
            from: "Marks",
            localField: "_id",
            foreignField: "studentId",
            as: "marksList"
        }
    },
    // Only evaluate students who have marks recorded
    {
        $match: {
            "marksList.0": { $exists: true }
        }
    },
    // Join with Department
    {
        $lookup: {
            from: "Departments",
            localField: "departmentId",
            foreignField: "_id",
            as: "dept"
        }
    },
    { $unwind: "$dept" },
    // Join with Semester
    {
        $lookup: {
            from: "Semesters",
            localField: "currentSemesterId",
            foreignField: "_id",
            as: "sem"
        }
    },
    { $unwind: "$sem" },
    // Compute student academic metrics
    {
        $project: {
            _id: 0,
            studentRoll: 1,
            studentName: { $concat: ["$firstName", " ", "$lastName"] },
            department: "$dept.departmentCode",
            currentSemester: "$sem.semesterName",
            totalEvaluatedPapers: { $size: "$marksList" },
            overallAverageMarks: {
                $round: [{ $avg: "$marksList.totalMarks" }, 2]
            },
            calculatedSGPA: {
                $round: [{ $avg: "$marksList.gradePoint" }, 2]
            },
            totalBacklogs: {
                $sum: {
                    $map: {
                        input: "$marksList",
                        as: "m",
                        in: {
                            $cond: [{ $eq: ["$$m.status", "Fail"] }, 1, 0]
                        }
                    }
                }
            }
        }
    },
    // Determine academic standing based on backlogs and SGPA
    {
        $addFields: {
            academicStanding: {
                $switch: {
                    branches: [
                        {
                            case: { $and: [{ $eq: ["$totalBacklogs", 0] }, { $gte: ["$calculatedSGPA", 9.0] }] },
                            then: "Outstanding / High Honors"
                        },
                        {
                            case: { $eq: ["$totalBacklogs", 0] },
                            then: "First Class / Good Standing"
                        },
                        {
                            case: { $lte: ["$totalBacklogs", 2] },
                            then: "Promoted with Backlog (Remedial Needed)"
                        }
                    ],
                    default: "Academic Defaulter / Critical Intervention"
                }
            }
        }
    },
    { $sort: { calculatedSGPA: -1, studentRoll: 1 } }
]).toArray();

printjson(query10);

print("==================================================================");
print("All 10 Capstone Aggregation Pipelines executed successfully!");
print("==================================================================");
