# Smart Campus – Academic and Student Performance Management System
## MongoDB Database Architecture & DBMS Capstone Project Documentation

---

## 1. Project Objective & Executive Summary

The **Smart Campus Academic and Student Performance Management System** is a centralized, scalable, document-oriented database engineered to manage student records, faculty allocations, academic departments, course curricula, semester registrations, daily attendance tracking, internal/external examinations, and longitudinal student academic performance.

The database is built on **MongoDB (5.0+)**, leveraging flexible document models, atomic updates, B-Tree compound indexing, strict schema validations using `$jsonSchema`, and high-performance **Aggregation Pipelines** for real-time institutional analytics.

### Key Database Metrics
- **Database Name**: `SmartCampusDB`
- **Target Engine**: MongoDB 5.0+ / 6.0+ / 7.0+
- **Total Collections**: 10 Collections
- **Design Paradigm**: Hybrid (Embedded documents for bounded sub-entities, Normalized ObjectId referencing for scalable multi-entity relations)
- **Data Integrity**: Enforced via `$jsonSchema` validators, unique compound indexes, and document-level constraints.

---

## 2. Database Architecture & Relationship Design

### 2.1 Embedding vs. Referencing Rationale (DBMS Capstone Design Decisions)

In MongoDB architecture, deciding between **Embedding** (Denormalization) and **Referencing** (Normalization via `ObjectId`) is the primary design consideration:

| Entity Relationship | Design Pattern | Justification |
| :--- | :--- | :--- |
| **Student $\rightarrow$ Address & Guardian** | **Embedded Document** | Bounded 1-to-1 / 1-to-few relationship. Address and guardian information are almost always queried together with the student profile and never queried in isolation. Embedding guarantees zero-join reads and atomic updates. |
| **Course $\rightarrow$ Syllabus Modules** | **Embedded Array** | Bounded list of strings representing curriculum modules. Never exceeds the 16MB document limit and eliminates external lookups. |
| **Student $\rightarrow$ Department** | **Referenced (`ObjectId`)** | 1-to-Many relationship. Departments are shared across thousands of students. Referencing avoids duplicate storage of department metadata and facilitates institutional reorganizations. |
| **Faculty $\rightarrow$ Department** | **Referenced (`ObjectId`)** | 1-to-Many relationship. Faculty are tied to a department while maintaining independent lifecycle and contact details. |
| **Course $\rightarrow$ Department & Faculty** | **Referenced (`ObjectId`)** | Connects courses to their administrative department and assigned instructor. |
| **Student $\leftrightarrow$ Course (Enrollments)** | **Referenced Collection** | Many-to-Many bridge collection. Holds enrollment lifecycle metadata (`status`, `enrollmentDate`, `semesterId`) and scales independently without bloating student documents. |
| **Student $\rightarrow$ Attendance** | **Referenced Collection** | High-velocity, unbounded 1-to-Many relationship. Daily attendance logs generate hundreds of entries per student per semester. Storing them in a separate collection prevents exceeding the 16MB BSON document cap and supports high-write throughput. |
| **Course $\rightarrow$ Examinations** | **Referenced Collection** | 1-to-Many relationship. Exams link to specific courses and semesters. |
| **Student $\leftrightarrow$ Examination (Marks)** | **Referenced Collection** | Connects students to specific examinations with detailed breakdowns (internal marks, external marks, grades, grade points, and pass/fail statuses). |
| **Users $\rightarrow$ Profile Reference** | **Referenced (`ObjectId`)** | 1-to-1 polymorphic reference connecting authentication credentials with either a `Students` or `Faculty` document. |

---

## 3. The 10 Database Collections

```
SmartCampusDB
 ├── Departments          (Academic departments, codes, HOD details)
 ├── Semesters            (Academic sessions, terms, active flags)
 ├── Users                (Authentication, roles: Admin/Faculty/Student)
 ├── Faculty              (Faculty profiles, designations, specializations)
 ├── Students             (Student profiles with embedded address and guardian)
 ├── Courses              (Catalog, credits, modules, assigned faculty)
 ├── Enrollments          (Student-Course-Semester registration bridge)
 ├── Attendance           (Daily attendance logs, status, faculty marker)
 ├── Examinations         (Mid-term, final, internal assessment definitions)
 └── Marks                (Student scores, grades, points, and result status)
```

### 3.1 Collections & Schema Summary

1. **`Departments`**: Stores department metadata (`departmentCode`, `departmentName`, `hodName`, `establishedYear`, `contactEmail`).
2. **`Semesters`**: Stores academic periods (`semesterName`, `semesterNumber`, `academicYear`, `isActive`, `startDate`, `endDate`).
3. **`Users`**: Handles authentication and role-based permissions (`username`, `email`, `passwordHash`, `role` [Admin/Faculty/Student], `status`, `profileRef`).
4. **`Faculty`**: Stores instructor profiles (`facultyCode`, `firstName`, `lastName`, `email`, `phone`, `departmentId`, `designation`, `specialization`, `joiningDate`, `experienceYears`).
5. **`Students`**: Stores student profiles with embedded documents (`studentRoll`, `firstName`, `lastName`, `email`, `phone`, `departmentId`, `currentSemesterId`, `enrollmentYear`, `gender`, `dateOfBirth`, `address: { street, city, state, pincode }`, `guardian: { guardianName, relation, phone }`).
6. **`Courses`**: Stores course curriculum details (`courseCode`, `courseName`, `credits`, `departmentId`, `facultyId`, `semesterNumber`, `syllabusModules`, `description`).
7. **`Enrollments`**: Manages course registrations (`studentId`, `courseId`, `semesterId`, `enrollmentDate`, `status` [Enrolled/Completed/Dropped]).
8. **`Attendance`**: Records daily classroom participation (`studentId`, `courseId`, `attendanceDate`, `status` [Present/Absent/Late/Excused], `markedByFacultyId`, `remarks`).
9. **`Examinations`**: Defines formal assessments (`examName`, `examType` [Mid-Term/Final/Internal/Practical], `courseId`, `semesterId`, `examDate`, `maxInternalMarks`, `maxExternalMarks`, `totalMaxMarks`).
10. **`Marks`**: Stores student academic evaluations (`examId`, `studentId`, `courseId`, `internalMarks`, `externalMarks`, `totalMarks`, `grade`, `gradePoint`, `status` [Pass/Fail/Absent], `evaluationDate`, `comments`).

---

## 4. Indexing Strategy & Query Optimization

Indexes are critical in MongoDB to avoid full collection scans (`COLLSCAN`) and ensure efficient index scans (`IXSCAN`).

| Collection | Index Fields | Type | Purpose |
| :--- | :--- | :--- | :--- |
| **Departments** | `{ departmentCode: 1 }` | Unique B-Tree | Prevents duplicate department codes. |
| **Semesters** | `{ semesterNumber: 1, academicYear: 1 }` | Compound Unique | Enforces uniqueness per academic session. |
| **Users** | `{ username: 1 }`, `{ email: 1 }` | Unique B-Tree | Ensures unique credentials for authentication. |
| **Faculty** | `{ facultyCode: 1 }`, `{ email: 1 }` | Unique B-Tree | Prevents duplicate faculty identifiers. |
| **Faculty** | `{ firstName: "text", lastName: "text", specialization: "text" }` | Text Index | Enables fast keyword search on faculty expertise. |
| **Students** | `{ studentRoll: 1 }`, `{ email: 1 }` | Unique B-Tree | Enforces unique institutional roll numbers. |
| **Students** | `{ departmentId: 1, currentSemesterId: 1 }` | Compound Index | Optimizes frequent queries filtering students by branch and semester. |
| **Courses** | `{ courseCode: 1 }` | Unique B-Tree | Prevents duplicate course catalog codes. |
| **Courses** | `{ departmentId: 1, semesterNumber: 1 }` | Compound Index | Speeds up course lookups by department and semester. |
| **Enrollments** | `{ studentId: 1, courseId: 1, semesterId: 1 }` | Compound Unique | **Prevents a student from enrolling in the same course twice in one term.** |
| **Attendance** | `{ studentId: 1, courseId: 1, attendanceDate: 1 }` | Compound Unique | **Ensures duplicate attendance cannot be logged for the same student, course, and date.** |
| **Marks** | `{ examId: 1, studentId: 1 }` | Compound Unique | **Enforces one mark record per student per examination.** |
| **Marks** | `{ studentId: 1, gradePoint: -1 }` | Compound Index | Speeds up student academic transcript and GPA generation. |

---

## 5. The 10 Capstone Aggregation Pipelines

All 10 required database queries are implemented as native **MongoDB Aggregation Pipelines** in `05_aggregation_queries.js`.

### Query 1: All Students in a Particular Department
```javascript
db.Students.aggregate([
    { $lookup: { from: "Departments", localField: "departmentId", foreignField: "_id", as: "dept" } },
    { $unwind: "$dept" },
    { $match: { "dept.departmentCode": "CSE" } },
    { $lookup: { from: "Semesters", localField: "currentSemesterId", foreignField: "_id", as: "sem" } },
    { $unwind: "$sem" },
    {
        $project: {
            _id: 0,
            studentRoll: 1,
            fullName: { $concat: ["$firstName", " ", "$lastName"] },
            email: 1,
            department: "$dept.departmentName",
            currentSemester: "$sem.semesterName",
            city: "$address.city"
        }
    },
    { $sort: { studentRoll: 1 } }
]);
```

### Query 2: Students with Attendance Below 75% (Defaulters List)
```javascript
db.Attendance.aggregate([
    {
        $group: {
            _id: { studentId: "$studentId", courseId: "$courseId" },
            totalSessionsHeld: { $sum: 1 },
            sessionsAttended: {
                $sum: { $cond: [{ $in: ["$status", ["Present", "Late"]] }, 1, 0] }
            }
        }
    },
    {
        $project: {
            studentId: "$_id.studentId",
            courseId: "$_id.courseId",
            totalSessionsHeld: 1,
            sessionsAttended: 1,
            attendancePercentage: {
                $round: [{ $multiply: [{ $divide: ["$sessionsAttended", "$totalSessionsHeld"] }, 100] }, 2]
            }
        }
    },
    { $match: { attendancePercentage: { $lt: 75.0 } } },
    { $lookup: { from: "Students", localField: "studentId", foreignField: "_id", as: "student" } },
    { $unwind: "$student" },
    { $lookup: { from: "Courses", localField: "courseId", foreignField: "_id", as: "course" } },
    { $unwind: "$course" },
    {
        $project: {
            _id: 0,
            studentRoll: "$student.studentRoll",
            studentName: { $concat: ["$student.firstName", " ", "$student.lastName"] },
            courseCode: "$course.courseCode",
            courseName: "$course.courseName",
            totalSessionsHeld: 1,
            sessionsAttended: 1,
            attendancePercentage: 1,
            status: { $literal: "Defaulter (<75%)" }
        }
    },
    { $sort: { attendancePercentage: 1 } }
]);
```

### Query 3: Top 10 Students Based on Marks and Performance Ranking
```javascript
db.Marks.aggregate([
    {
        $group: {
            _id: "$studentId",
            evaluatedPapers: { $sum: 1 },
            grandTotalMarks: { $sum: "$totalMarks" },
            averagePercentage: { $round: [{ $avg: "$totalMarks" }, 2] },
            calculatedCGPA: { $round: [{ $avg: "$gradePoint" }, 2] },
            failedCount: { $sum: { $cond: [{ $eq: ["$status", "Fail"] }, 1, 0] } }
        }
    },
    { $match: { failedCount: 0 } },
    { $lookup: { from: "Students", localField: "_id", foreignField: "_id", as: "student" } },
    { $unwind: "$student" },
    { $lookup: { from: "Departments", localField: "student.departmentId", foreignField: "_id", as: "dept" } },
    { $unwind: "$dept" },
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
]);
```

### Query 4: Average Marks in Each Course
```javascript
db.Marks.aggregate([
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
    { $lookup: { from: "Courses", localField: "_id", foreignField: "_id", as: "course" } },
    { $unwind: "$course" },
    { $lookup: { from: "Departments", localField: "course.departmentId", foreignField: "_id", as: "dept" } },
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
]);
```

### Query 5: Semester-Wise Pass Percentage
```javascript
db.Marks.aggregate([
    { $lookup: { from: "Examinations", localField: "examId", foreignField: "_id", as: "exam" } },
    { $unwind: "$exam" },
    {
        $group: {
            _id: "$exam.semesterId",
            totalEvaluations: { $sum: 1 },
            passedEvaluations: { $sum: { $cond: [{ $eq: ["$status", "Pass"] }, 1, 0] } },
            failedEvaluations: { $sum: { $cond: [{ $eq: ["$status", "Fail"] }, 1, 0] } }
        }
    },
    { $lookup: { from: "Semesters", localField: "_id", foreignField: "_id", as: "semester" } },
    { $unwind: "$semester" },
    {
        $project: {
            _id: 0,
            semesterName: "$semester.semesterName",
            academicYear: "$semester.academicYear",
            totalEvaluations: 1,
            passedEvaluations: 1,
            failedEvaluations: 1,
            passPercentage: {
                $round: [{ $multiply: [{ $divide: ["$passedEvaluations", "$totalEvaluations"] }, 100] }, 2]
            }
        }
    },
    { $sort: { semesterName: 1 } }
]);
```

### Query 6: Students Who Failed in Any Subject (Defaulters / Remedial Candidates)
```javascript
db.Marks.aggregate([
    { $match: { $or: [{ status: "Fail" }, { grade: "F" }, { grade: "AB" }] } },
    { $lookup: { from: "Students", localField: "studentId", foreignField: "_id", as: "student" } },
    { $unwind: "$student" },
    { $lookup: { from: "Courses", localField: "courseId", foreignField: "_id", as: "course" } },
    { $unwind: "$course" },
    { $lookup: { from: "Examinations", localField: "examId", foreignField: "_id", as: "exam" } },
    { $unwind: "$exam" },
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
            comments: 1
        }
    },
    { $sort: { studentRoll: 1, courseCode: 1 } }
]);
```

### Query 7: Faculty-Wise Assigned Courses
```javascript
db.Faculty.aggregate([
    { $lookup: { from: "Courses", localField: "_id", foreignField: "facultyId", as: "assignedCourses" } },
    { $lookup: { from: "Departments", localField: "departmentId", foreignField: "_id", as: "dept" } },
    { $unwind: "$dept" },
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
                    in: { courseCode: "$$c.courseCode", courseName: "$$c.courseName", credits: "$$c.credits" }
                }
            }
        }
    },
    { $sort: { totalAssignedCourses: -1, facultyCode: 1 } }
]);
```

### Query 8: Course-Wise Student Enrollment
```javascript
db.Courses.aggregate([
    { $lookup: { from: "Enrollments", localField: "_id", foreignField: "courseId", as: "enrollments" } },
    { $lookup: { from: "Departments", localField: "departmentId", foreignField: "_id", as: "dept" } },
    { $unwind: "$dept" },
    { $lookup: { from: "Faculty", localField: "facultyId", foreignField: "_id", as: "instructor" } },
    { $unwind: "$instructor" },
    {
        $project: {
            _id: 0,
            courseCode: 1,
            courseName: 1,
            credits: 1,
            department: "$dept.departmentCode",
            instructorName: { $concat: ["$instructor.firstName", " ", "$instructor.lastName"] },
            totalEnrolledStudents: { $size: "$enrollments" }
        }
    },
    { $sort: { totalEnrolledStudents: -1, courseCode: 1 } }
]);
```

### Query 9: Department-Wise Student Count & Academic Resources
```javascript
db.Departments.aggregate([
    { $lookup: { from: "Students", localField: "_id", foreignField: "departmentId", as: "students" } },
    { $lookup: { from: "Faculty", localField: "_id", foreignField: "departmentId", as: "faculty" } },
    { $lookup: { from: "Courses", localField: "_id", foreignField: "departmentId", as: "courses" } },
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
]);
```

### Query 10: Student-Wise Overall Academic Performance (SGPA, Average, Academic Standing)
```javascript
db.Students.aggregate([
    { $lookup: { from: "Marks", localField: "_id", foreignField: "studentId", as: "marksList" } },
    { $match: { "marksList.0": { $exists: true } } },
    { $lookup: { from: "Departments", localField: "departmentId", foreignField: "_id", as: "dept" } },
    { $unwind: "$dept" },
    { $lookup: { from: "Semesters", localField: "currentSemesterId", foreignField: "_id", as: "sem" } },
    { $unwind: "$sem" },
    {
        $project: {
            _id: 0,
            studentRoll: 1,
            studentName: { $concat: ["$firstName", " ", "$lastName"] },
            department: "$dept.departmentCode",
            currentSemester: "$sem.semesterName",
            totalEvaluatedPapers: { $size: "$marksList" },
            overallAverageMarks: { $round: [{ $avg: "$marksList.totalMarks" }, 2] },
            calculatedSGPA: { $round: [{ $avg: "$marksList.gradePoint" }, 2] },
            totalBacklogs: {
                $sum: {
                    $map: {
                        input: "$marksList",
                        as: "m",
                        in: { $cond: [{ $eq: ["$$m.status", "Fail"] }, 1, 0] }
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
]);
```

---

## 6. Execution Instructions (MongoDB Compass & mongosh)

### Method A: Single Command Execution in MongoDB Shell (`mongosh`)

1. Open your terminal in the project directory:
   ```powershell
   cd d:\Project\DBMACapstone
   ```
2. Run the master initialization script:
   ```bash
   mongosh "mongodb://localhost:27017" init_database.js
   ```
3. To run CRUD operations:
   ```bash
   mongosh "mongodb://localhost:27017" 04_crud_operations.js
   ```
4. To execute the 10 Capstone Aggregation queries:
   ```bash
   mongosh "mongodb://localhost:27017" 05_aggregation_queries.js
   ```

### Method B: Using MongoDB Compass

1. Open **MongoDB Compass** and click **Connect** (`mongodb://localhost:27017`).
2. Open the embedded **_MONGOSH_** terminal bar at the bottom.
3. Switch to the project database:
   ```javascript
   use SmartCampusDB;
   ```
4. Copy and paste the contents of `01_schema_validation.js`, `02_indexes.js`, `03_sample_data.js`, and `05_aggregation_queries.js` directly into the terminal.
5. In Compass GUI, navigate to:
   - **Collections Tab**: Inspect the 10 collections.
   - **Schema Tab**: Click *"Analyze Schema"* on `Students` to visualize data types, null rates, and embedded objects (`address`, `guardian`).
   - **Aggregations Tab**: Paste any of the pipeline queries to test stage-by-stage document transformations interactively.
   - **Indexes Tab**: Verify single, compound, and unique constraints.

---

## 7. B.Tech DBMS Capstone Viva Voce Guide (Q&A)

### Q1: Why did you choose MongoDB over a Relational DBMS (RDBMS) for this Smart Campus system?
> **Answer**: MongoDB's document model provides:
> 1. **Flexible Polymorphic Schema**: Different courses, faculties, and evaluations can store custom attributes without complex ALTER TABLE migrations.
> 2. **Embedded Sub-documents**: Eliminates costly relational joins for frequently co-read entities like student addresses, guardian details, and course modules.
> 3. **Horizontal Scalability**: Through native sharding, the system can scale across clusters to handle millions of real-time attendance and assessment records.
> 4. **Rich Aggregation Framework**: Powerful `$lookup`, `$group`, `$facet`, and `$project` operators provide real-time institutional analytics on par with relational SQL reporting.

### Q2: How do you enforce data integrity in MongoDB without foreign key constraints?
> **Answer**: Data integrity is guaranteed through:
> 1. **Schema Validation (`$jsonSchema`)**: Configured with `validationLevel: "strict"` and `validationAction: "error"`, ensuring documents cannot be inserted or updated if they violate required field rules, data types, or value bounds.
> 2. **Compound Unique Indexes**: For instance, `{ studentId: 1, courseId: 1, attendanceDate: 1 }` prevents duplicate daily attendance, and `{ studentId: 1, courseId: 1, semesterId: 1 }` prevents duplicate course enrollments.
> 3. **Multi-Document ACID Transactions**: For multi-collection updates (like enrollment and fee debit), MongoDB 4.0+ provides session-based transactions with full ACID guarantees.

### Q3: What is the difference between an embedded document and a referenced document?
> **Answer**:
> - **Embedded Document**: Contained directly within a parent document (e.g., student address). Best for 1-to-1 or bounded 1-to-N relationships where child data is queried with the parent and does not grow indefinitely.
> - **Referenced Document**: Stored in a separate collection and referenced via `ObjectId` (e.g., Student $\rightarrow$ Department). Best for 1-to-Many, Many-to-Many, or high-velocity data (like daily attendance) to prevent reaching the 16MB BSON document size limit.

### Q4: How does `$lookup` work in MongoDB?
> **Answer**: `$lookup` performs a left outer join between two collections within an aggregation pipeline. It matches documents where `localField` equals `foreignField` from the target collection and outputs the matching documents as an array field (`as: "fieldName"`). To flatten the joined array into a single object, the `$unwind` stage is applied.

### Q5: How do compound indexes optimize query performance in MongoDB?
> **Answer**: A compound index indexes multiple fields in a specific order (e.g., `{ departmentId: 1, currentSemesterId: 1 }`). By following the **Equality, Sort, Range (ESR)** rule, queries that filter or sort on these fields can be satisfied directly via the index (`IXSCAN`) without scanning every document (`COLLSCAN`), drastically reducing CPU and I/O consumption.
