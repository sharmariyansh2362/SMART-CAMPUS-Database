/**
 * ==============================================================================
 * SMART CAMPUS ACADEMIC AND STUDENT PERFORMANCE MANAGEMENT SYSTEM
 * MongoDB Index Creation & Query Optimization Script
 * ==============================================================================
 * Database: SmartCampusDB
 * Target: MongoDB 5.0+ (MongoDB Shell `mongosh` / MongoDB Compass)
 * 
 * Demonstrates:
 * 1. Single Field Indexes (B-tree)
 * 2. Compound Indexes (Multi-key access optimization)
 * 3. Unique Constraints (Preventing duplicate enrollments, duplicate attendance, etc.)
 * 4. Text Search Indexes (Full-text search on faculty, students, course curricula)
 * 5. Explain Plan optimization concepts for Viva
 * ==============================================================================
 */

db = db.getSiblingDB("SmartCampusDB");

print("==================================================================");
print("Creating Indexes for: SmartCampusDB");
print("==================================================================");

// ------------------------------------------------------------------------------
// 1. Departments Indexes
// ------------------------------------------------------------------------------
db.Departments.createIndex({ departmentCode: 1 }, { unique: true, name: "idx_unique_department_code" });
db.Departments.createIndex({ departmentName: 1 }, { name: "idx_department_name" });
print("Indexed: Departments");

// ------------------------------------------------------------------------------
// 2. Semesters Indexes
// ------------------------------------------------------------------------------
db.Semesters.createIndex({ semesterNumber: 1, academicYear: 1 }, { unique: true, name: "idx_unique_semester_year" });
db.Semesters.createIndex({ isActive: 1 }, { name: "idx_semester_active" });
print("Indexed: Semesters");

// ------------------------------------------------------------------------------
// 3. Users Indexes
// ------------------------------------------------------------------------------
db.Users.createIndex({ username: 1 }, { unique: true, name: "idx_unique_username" });
db.Users.createIndex({ email: 1 }, { unique: true, name: "idx_unique_user_email" });
db.Users.createIndex({ role: 1 }, { name: "idx_user_role" });
print("Indexed: Users");

// ------------------------------------------------------------------------------
// 4. Faculty Indexes
// ------------------------------------------------------------------------------
db.Faculty.createIndex({ facultyCode: 1 }, { unique: true, name: "idx_unique_faculty_code" });
db.Faculty.createIndex({ email: 1 }, { unique: true, name: "idx_unique_faculty_email" });
db.Faculty.createIndex({ departmentId: 1 }, { name: "idx_faculty_dept" });
db.Faculty.createIndex(
    { firstName: "text", lastName: "text", specialization: "text" }, 
    { name: "idx_text_faculty_search" }
);
print("Indexed: Faculty (including Text Search Index)");

// ------------------------------------------------------------------------------
// 5. Students Indexes
// ------------------------------------------------------------------------------
db.Students.createIndex({ studentRoll: 1 }, { unique: true, name: "idx_unique_student_roll" });
db.Students.createIndex({ email: 1 }, { unique: true, name: "idx_unique_student_email" });
// Compound Index for frequent filtering by department and semester
db.Students.createIndex({ departmentId: 1, currentSemesterId: 1 }, { name: "idx_student_dept_sem" });
db.Students.createIndex({ enrollmentYear: 1 }, { name: "idx_student_enrollment_year" });
db.Students.createIndex(
    { firstName: "text", lastName: "text" }, 
    { name: "idx_text_student_search" }
);
print("Indexed: Students (including Compound & Text Search)");

// ------------------------------------------------------------------------------
// 6. Courses Indexes
// ------------------------------------------------------------------------------
db.Courses.createIndex({ courseCode: 1 }, { unique: true, name: "idx_unique_course_code" });
// Compound Index: Filtering courses by department and semester
db.Courses.createIndex({ departmentId: 1, semesterNumber: 1 }, { name: "idx_courses_dept_sem" });
db.Courses.createIndex({ facultyId: 1 }, { name: "idx_courses_faculty" });
db.Courses.createIndex(
    { courseName: "text", description: "text" }, 
    { name: "idx_text_course_search" }
);
print("Indexed: Courses (including Compound & Text Search)");

// ------------------------------------------------------------------------------
// 7. Enrollments Indexes
// ------------------------------------------------------------------------------
// Compound Unique Index: Prevent a student from enrolling in the same course twice in the same semester
db.Enrollments.createIndex(
    { studentId: 1, courseId: 1, semesterId: 1 }, 
    { unique: true, name: "idx_unique_student_course_enrollment" }
);
db.Enrollments.createIndex({ courseId: 1 }, { name: "idx_enrollment_course" });
db.Enrollments.createIndex({ status: 1 }, { name: "idx_enrollment_status" });
print("Indexed: Enrollments (Compound Unique constraint enforced)");

// ------------------------------------------------------------------------------
// 8. Attendance Indexes
// ------------------------------------------------------------------------------
// Compound Unique Index: A student cannot have multiple attendance logs for the exact same course and date
db.Attendance.createIndex(
    { studentId: 1, courseId: 1, attendanceDate: 1 }, 
    { unique: true, name: "idx_unique_attendance_daily" }
);
db.Attendance.createIndex({ courseId: 1, attendanceDate: 1 }, { name: "idx_attendance_course_date" });
db.Attendance.createIndex({ status: 1 }, { name: "idx_attendance_status" });
print("Indexed: Attendance (Compound Unique daily logs enforced)");

// ------------------------------------------------------------------------------
// 9. Examinations Indexes
// ------------------------------------------------------------------------------
db.Examinations.createIndex({ courseId: 1, semesterId: 1 }, { name: "idx_exam_course_sem" });
db.Examinations.createIndex({ examType: 1 }, { name: "idx_exam_type" });
print("Indexed: Examinations");

// ------------------------------------------------------------------------------
// 10. Marks Indexes
// ------------------------------------------------------------------------------
// Compound Unique Index: One mark entry per exam per student
db.Marks.createIndex(
    { examId: 1, studentId: 1 }, 
    { unique: true, name: "idx_unique_exam_student_mark" }
);
db.Marks.createIndex({ courseId: 1, status: 1 }, { name: "idx_marks_course_status" });
db.Marks.createIndex({ studentId: 1, gradePoint: -1 }, { name: "idx_student_performance" });
db.Marks.createIndex({ totalMarks: -1 }, { name: "idx_marks_ranking" });
print("Indexed: Marks (Compound Unique & Sorting optimization)");

print("==================================================================");
print("All Indexes successfully created across 10 Collections!");
print("==================================================================");
