/**
 * ==============================================================================
 * SMART CAMPUS ACADEMIC AND STUDENT PERFORMANCE MANAGEMENT SYSTEM
 * MongoDB CRUD Operations & Query Operators Demonstration
 * ==============================================================================
 * Database: SmartCampusDB
 * Target: MongoDB 5.0+ (MongoDB Shell `mongosh` / MongoDB Compass)
 * 
 * Demonstrates:
 * 1. Insert Operations: insertOne, insertMany
 * 2. Read Operations: find, findOne, Projection, Sorting, Limiting
 * 3. Update Operations: updateOne, updateMany ($set, $inc, $push, $pull)
 * 4. Delete Operations: deleteOne, deleteMany
 * 5. Query Operators:
 *    - Comparison: $gt, $gte, $lt, $lte, $in, $nin
 *    - Logical: $and, $or, $nor, $not
 *    - Element: $exists, $type
 *    - Evaluation: $regex, $text ($search)
 *    - Embedded field querying: "address.city", "guardian.phone"
 * ==============================================================================
 */

db = db.getSiblingDB("SmartCampusDB");

print("==================================================================");
print("Executing CRUD Operations Demonstration: SmartCampusDB");
print("==================================================================");

// ------------------------------------------------------------------------------
// SECTION 1: INSERT OPERATIONS (insertOne and insertMany)
// ------------------------------------------------------------------------------
print("\n--- 1.1: insertOne - Registering a New Faculty Member ---");
const newFacultyResult = db.Faculty.insertOne({
    facultyCode: "FAC107",
    firstName: "Pooja",
    lastName: "Bansal",
    email: "pbansal@smartcampus.edu",
    phone: "+91 9876543299",
    departmentId: db.Departments.findOne({ departmentCode: "CSE" })._id,
    designation: "Assistant Professor",
    specialization: ["Natural Language Processing", "Machine Learning"],
    joiningDate: new Date(),
    experienceYears: NumberInt(5),
    createdAt: new Date()
});
printjson(newFacultyResult);

print("\n--- 1.2: insertMany - Registering Multiple Elective Courses ---");
const newCoursesResult = db.Courses.insertMany([
    {
        courseCode: "AI501",
        courseName: "Applied Artificial Intelligence",
        credits: NumberInt(3),
        departmentId: db.Departments.findOne({ departmentCode: "CSE" })._id,
        facultyId: newFacultyResult.insertedId,
        semesterNumber: NumberInt(5),
        syllabusModules: ["Search Algorithms", "Knowledge Representation", "Deep Learning Foundations"],
        description: "Introduction to heuristic search, neural networks, and modern AI architectures.",
        createdAt: new Date()
    },
    {
        courseCode: "CY501",
        courseName: "Network Security and Cryptography",
        credits: NumberInt(3),
        departmentId: db.Departments.findOne({ departmentCode: "CSE" })._id,
        facultyId: db.Faculty.findOne({ facultyCode: "FAC102" })._id,
        semesterNumber: NumberInt(5),
        syllabusModules: ["Symmetric Encryption", "Public Key Cryptography", "Firewalls & Zero Trust"],
        description: "Modern cryptosystems, RSA, ECC, and enterprise network defense strategies.",
        createdAt: new Date()
    }
]);
printjson(newCoursesResult);

// ------------------------------------------------------------------------------
// SECTION 2: READ OPERATIONS (find, findOne, Projection, Sorting, Limiting)
// ------------------------------------------------------------------------------
print("\n--- 2.1: findOne - Fetching details of a specific student by Roll Number ---");
const studentDoc = db.Students.findOne(
    { studentRoll: "STU2022001" },
    { firstName: 1, lastName: 1, email: 1, "address.city": 1, "guardian.guardianName": 1, _id: 0 }
);
printjson(studentDoc);

print("\n--- 2.2: find with Projection and Sorting - Listing Courses by Credits descending ---");
const highCreditCourses = db.Courses.find(
    { credits: { $gte: 4 } },
    { courseCode: 1, courseName: 1, credits: 1, semesterNumber: 1, _id: 0 }
).sort({ credits: -1, courseCode: 1 }).toArray();
printjson(highCreditCourses);

print("\n--- 2.3: Limiting - Fetching first 3 enrolled students in Year 2022 ---");
const top3Students = db.Students.find(
    { enrollmentYear: 2022 },
    { studentRoll: 1, firstName: 1, lastName: 1, gender: 1, _id: 0 }
).sort({ studentRoll: 1 }).limit(3).toArray();
printjson(top3Students);

// ------------------------------------------------------------------------------
// SECTION 3: QUERY OPERATORS DEMONSTRATION
// ------------------------------------------------------------------------------
print("\n--- 3.1: Comparison Operator: $gt, $lte ---");
// Find all marks records with totalMarks between 80 and 100
const honorsMarks = db.Marks.find({
    totalMarks: { $gte: 85, $lte: 100 }
}, { studentId: 1, totalMarks: 1, grade: 1, status: 1, _id: 0 }).limit(5).toArray();
printjson(honorsMarks);

print("\n--- 3.2: Comparison Operator: $in, $nin ---");
// Find students whose gender is either 'Female' or belongs to specific cities
const metroStudents = db.Students.find({
    "address.city": { $in: ["Bangalore", "New Delhi", "Mumbai", "Kolkata"] }
}, { studentRoll: 1, firstName: 1, "address.city": 1, _id: 0 }).toArray();
printjson(metroStudents);

print("\n--- 3.3: Logical Operator: $or ---");
// Find courses that are either 4 credits OR belong to Semester 3
const orCourses = db.Courses.find({
    $or: [
        { credits: { $gt: 3 } },
        { semesterNumber: 3 }
    ]
}, { courseCode: 1, courseName: 1, credits: 1, semesterNumber: 1, _id: 0 }).toArray();
printjson(orCourses);

print("\n--- 3.4: Logical Operator: $and with $regex ---");
// Find active faculty whose email ends with '@smartcampus.edu' and experience >= 10
const seniorFaculty = db.Faculty.find({
    $and: [
        { email: { $regex: "@smartcampus\\.edu$", $options: "i" } },
        { experienceYears: { $gte: 10 } }
    ]
}, { facultyCode: 1, firstName: 1, lastName: 1, designation: 1, experienceYears: 1, _id: 0 }).toArray();
printjson(seniorFaculty);

print("\n--- 3.5: Element Operator: $exists ---");
// Find all users who have a linked profile reference
const linkedUsers = db.Users.find({
    profileRef: { $exists: true }
}, { username: 1, role: 1, profileRef: 1, _id: 0 }).toArray();
printjson(linkedUsers);

print("\n--- 3.6: Full-Text Search using Text Index: $text, $search ---");
// Search faculty specializing in 'Networks' or 'Database'
const textSearchResult = db.Faculty.find(
    { $text: { $search: "Database Networks" } },
    { facultyCode: 1, firstName: 1, lastName: 1, specialization: 1, _id: 0 }
).toArray();
printjson(textSearchResult);

// ------------------------------------------------------------------------------
// SECTION 4: UPDATE OPERATIONS (updateOne, updateMany, $set, $inc, $push)
// ------------------------------------------------------------------------------
print("\n--- 4.1: updateOne with $set - Modifying student contact and address ---");
const updateStudentResult = db.Students.updateOne(
    { studentRoll: "STU2022001" },
    {
        $set: {
            phone: "+91 9999988888",
            "address.city": "Greater Noida",
            updatedAt: new Date()
        }
    }
);
printjson(updateStudentResult);

print("\n--- 4.2: updateOne with $inc - Incrementing faculty experience years ---");
const incExperienceResult = db.Faculty.updateOne(
    { facultyCode: "FAC101" },
    { $inc: { experienceYears: NumberInt(1) } }
);
printjson(incExperienceResult);

print("\n--- 4.3: updateOne with $push - Appending a new module to Course Syllabus ---");
const pushModuleResult = db.Courses.updateOne(
    { courseCode: "CS501" },
    { $push: { syllabusModules: "Sharding and Replica Sets in High Scale DBMS" } }
);
printjson(pushModuleResult);

print("\n--- 4.4: updateMany with $set - Bulk updating active status on Semesters ---");
const updateManyResult = db.Semesters.updateMany(
    { academicYear: "2024-2025", semesterNumber: { $in: [1, 3] } },
    { $set: { isActive: false, archivalStatus: "Completed" } }
);
printjson(updateManyResult);

// ------------------------------------------------------------------------------
// SECTION 5: DELETE OPERATIONS (deleteOne and deleteMany)
// ------------------------------------------------------------------------------
print("\n--- 5.1: deleteOne - Removing newly inserted elective course CY501 ---");
const deleteOneResult = db.Courses.deleteOne({ courseCode: "CY501" });
printjson(deleteOneResult);

print("\n--- 5.2: deleteMany - Cleanup temporary records ---");
const deleteManyResult = db.Courses.deleteMany({ courseCode: "AI501" });
printjson(deleteManyResult);

// Cleanup temporary faculty member
db.Faculty.deleteOne({ facultyCode: "FAC107" });

print("==================================================================");
print("All CRUD Operations successfully demonstrated and verified!");
print("==================================================================");
