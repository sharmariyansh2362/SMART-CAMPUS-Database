/**
 * ==============================================================================
 * SMART CAMPUS ACADEMIC AND STUDENT PERFORMANCE MANAGEMENT SYSTEM
 * MongoDB Database Setup & Schema Validation Script
 * ==============================================================================
 * Database: SmartCampusDB
 * Target: MongoDB 5.0+ (MongoDB Shell `mongosh` / MongoDB Compass)
 * 
 * Demonstrates:
 * 1. Database creation & selection: `use SmartCampusDB`
 * 2. Collection creation with `$jsonSchema` validators
 * 3. Enforcing BSON data types, required fields, and enum constraints
 * 4. Implementation of Document Validation (`validationLevel: "strict"`, `validationAction: "error"`)
 * 5. Handling both Embedded Documents (e.g., address, guardian) and Referenced Documents (ObjectId)
 * ==============================================================================
 */

// Switch to or create database
db = db.getSiblingDB("SmartCampusDB");

print("==================================================================");
print("Initializing MongoDB Schema Validation for: SmartCampusDB");
print("==================================================================");

// Helper function to safely drop existing collection
function dropCollectionIfExists(collName) {
    const existing = db.getCollectionNames();
    if (existing.includes(collName)) {
        db[collName].drop();
        print(`Dropped existing collection: ${collName}`);
    }
}

// ------------------------------------------------------------------------------
// 1. COLLECTION: Departments
// ------------------------------------------------------------------------------
dropCollectionIfExists("Departments");
db.createCollection("Departments", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["departmentCode", "departmentName", "establishedYear"],
            properties: {
                _id: { bsonType: "objectId" },
                departmentCode: {
                    bsonType: "string",
                    description: "Unique department code (e.g., 'CSE', 'ECE') - required"
                },
                departmentName: {
                    bsonType: "string",
                    description: "Full title of the department - required"
                },
                hodName: {
                    bsonType: "string",
                    description: "Name of the Head of Department"
                },
                establishedYear: {
                    bsonType: "int",
                    minimum: 1950,
                    maximum: 2030,
                    description: "Year of department establishment - required int"
                },
                contactEmail: {
                    bsonType: "string",
                    pattern: "^.+@.+\\..+$",
                    description: "Official contact email address"
                },
                createdAt: { bsonType: "date" }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});
print("Created collection: Departments with schema validator.");

// ------------------------------------------------------------------------------
// 2. COLLECTION: Semesters
// ------------------------------------------------------------------------------
dropCollectionIfExists("Semesters");
db.createCollection("Semesters", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["semesterName", "semesterNumber", "academicYear", "isActive"],
            properties: {
                _id: { bsonType: "objectId" },
                semesterName: {
                    bsonType: "string",
                    description: "Descriptive name (e.g., 'Semester 5 (Fall 2024)') - required"
                },
                semesterNumber: {
                    bsonType: "int",
                    minimum: 1,
                    maximum: 8,
                    description: "Semester digit 1 through 8 - required int"
                },
                academicYear: {
                    bsonType: "string",
                    description: "Academic session (e.g., '2024-2025') - required"
                },
                isActive: {
                    bsonType: "bool",
                    description: "Whether the semester is currently active - required"
                },
                startDate: { bsonType: "date" },
                endDate: { bsonType: "date" },
                createdAt: { bsonType: "date" }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});
print("Created collection: Semesters with schema validator.");

// ------------------------------------------------------------------------------
// 3. COLLECTION: Users (Authentication and Role-Based Access)
// ------------------------------------------------------------------------------
dropCollectionIfExists("Users");
db.createCollection("Users", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["username", "email", "passwordHash", "role", "status"],
            properties: {
                _id: { bsonType: "objectId" },
                username: {
                    bsonType: "string",
                    description: "Unique system username - required"
                },
                email: {
                    bsonType: "string",
                    pattern: "^.+@.+\\..+$",
                    description: "Login email address - required"
                },
                passwordHash: {
                    bsonType: "string",
                    description: "Bcrypt or hashed password string - required"
                },
                role: {
                    enum: ["Admin", "Faculty", "Student"],
                    description: "Role-based authorization tier - required"
                },
                status: {
                    enum: ["Active", "Inactive", "Suspended"],
                    description: "Account state - required"
                },
                profileRef: {
                    bsonType: "objectId",
                    description: "Optional reference to Student or Faculty document"
                },
                lastLogin: { bsonType: "date" },
                createdAt: { bsonType: "date" }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});
print("Created collection: Users with schema validator.");

// ------------------------------------------------------------------------------
// 4. COLLECTION: Faculty
// ------------------------------------------------------------------------------
dropCollectionIfExists("Faculty");
db.createCollection("Faculty", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["facultyCode", "firstName", "lastName", "email", "departmentId", "designation"],
            properties: {
                _id: { bsonType: "objectId" },
                userId: {
                    bsonType: "objectId",
                    description: "Reference to Users collection"
                },
                facultyCode: {
                    bsonType: "string",
                    description: "Unique employee code (e.g., 'FAC101') - required"
                },
                firstName: { bsonType: "string" },
                lastName: { bsonType: "string" },
                email: {
                    bsonType: "string",
                    pattern: "^.+@.+\\..+$"
                },
                phone: { bsonType: "string" },
                departmentId: {
                    bsonType: "objectId",
                    description: "Reference to Departments collection - required"
                },
                designation: {
                    enum: ["Professor", "Associate Professor", "Assistant Professor", "Visiting Faculty", "HOD"],
                    description: "Academic title - required"
                },
                specialization: {
                    bsonType: "array",
                    items: { bsonType: "string" },
                    description: "Areas of expertise"
                },
                joiningDate: { bsonType: "date" },
                experienceYears: { bsonType: "int" },
                createdAt: { bsonType: "date" }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});
print("Created collection: Faculty with schema validator.");

// ------------------------------------------------------------------------------
// 5. COLLECTION: Students (Embedded Address & Guardian Documents)
// ------------------------------------------------------------------------------
dropCollectionIfExists("Students");
db.createCollection("Students", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["studentRoll", "firstName", "lastName", "email", "departmentId", "currentSemesterId", "enrollmentYear", "gender"],
            properties: {
                _id: { bsonType: "objectId" },
                userId: {
                    bsonType: "objectId",
                    description: "Reference to Users collection"
                },
                studentRoll: {
                    bsonType: "string",
                    description: "Unique roll number (e.g., 'STU2022001') - required"
                },
                firstName: { bsonType: "string" },
                lastName: { bsonType: "string" },
                email: {
                    bsonType: "string",
                    pattern: "^.+@.+\\..+$"
                },
                phone: { bsonType: "string" },
                departmentId: {
                    bsonType: "objectId",
                    description: "Reference to Departments collection - required"
                },
                currentSemesterId: {
                    bsonType: "objectId",
                    description: "Reference to Semesters collection - required"
                },
                enrollmentYear: {
                    bsonType: "int",
                    minimum: 2000,
                    maximum: 2035
                },
                gender: {
                    enum: ["Male", "Female", "Other"]
                },
                dateOfBirth: { bsonType: "date" },
                // Embedded document: address
                address: {
                    bsonType: "object",
                    properties: {
                        street: { bsonType: "string" },
                        city: { bsonType: "string" },
                        state: { bsonType: "string" },
                        pincode: { bsonType: "string" }
                    }
                },
                // Embedded document: guardian
                guardian: {
                    bsonType: "object",
                    properties: {
                        guardianName: { bsonType: "string" },
                        relation: { bsonType: "string" },
                        phone: { bsonType: "string" }
                    }
                },
                createdAt: { bsonType: "date" }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});
print("Created collection: Students with schema validator.");

// ------------------------------------------------------------------------------
// 6. COLLECTION: Courses
// ------------------------------------------------------------------------------
dropCollectionIfExists("Courses");
db.createCollection("Courses", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["courseCode", "courseName", "credits", "departmentId", "facultyId", "semesterNumber"],
            properties: {
                _id: { bsonType: "objectId" },
                courseCode: {
                    bsonType: "string",
                    description: "Unique catalog code (e.g., 'CS501') - required"
                },
                courseName: {
                    bsonType: "string",
                    description: "Full course name - required"
                },
                credits: {
                    bsonType: "int",
                    minimum: 1,
                    maximum: 8,
                    description: "Credits assigned (1-8) - required int"
                },
                departmentId: {
                    bsonType: "objectId",
                    description: "Reference to Departments collection - required"
                },
                facultyId: {
                    bsonType: "objectId",
                    description: "Reference to primary assigned Faculty - required"
                },
                semesterNumber: {
                    bsonType: "int",
                    minimum: 1,
                    maximum: 8,
                    description: "Target semester number - required int"
                },
                syllabusModules: {
                    bsonType: "array",
                    items: { bsonType: "string" },
                    description: "List of curriculum modules"
                },
                description: { bsonType: "string" },
                createdAt: { bsonType: "date" }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});
print("Created collection: Courses with schema validator.");

// ------------------------------------------------------------------------------
// 7. COLLECTION: Enrollments (Many-to-Many Bridge)
// ------------------------------------------------------------------------------
dropCollectionIfExists("Enrollments");
db.createCollection("Enrollments", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["studentId", "courseId", "semesterId", "status"],
            properties: {
                _id: { bsonType: "objectId" },
                studentId: {
                    bsonType: "objectId",
                    description: "Reference to Students - required"
                },
                courseId: {
                    bsonType: "objectId",
                    description: "Reference to Courses - required"
                },
                semesterId: {
                    bsonType: "objectId",
                    description: "Reference to Semesters - required"
                },
                enrollmentDate: { bsonType: "date" },
                status: {
                    enum: ["Enrolled", "Completed", "Dropped"],
                    description: "Registration status - required"
                },
                createdAt: { bsonType: "date" }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});
print("Created collection: Enrollments with schema validator.");

// ------------------------------------------------------------------------------
// 8. COLLECTION: Attendance
// ------------------------------------------------------------------------------
dropCollectionIfExists("Attendance");
db.createCollection("Attendance", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["studentId", "courseId", "attendanceDate", "status"],
            properties: {
                _id: { bsonType: "objectId" },
                studentId: {
                    bsonType: "objectId",
                    description: "Reference to Students - required"
                },
                courseId: {
                    bsonType: "objectId",
                    description: "Reference to Courses - required"
                },
                attendanceDate: {
                    bsonType: "date",
                    description: "Session timestamp/date - required"
                },
                status: {
                    enum: ["Present", "Absent", "Late", "Excused"],
                    description: "Attendance marking - required"
                },
                markedByFacultyId: {
                    bsonType: "objectId",
                    description: "Reference to Faculty who recorded the attendance"
                },
                remarks: { bsonType: "string" },
                createdAt: { bsonType: "date" }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});
print("Created collection: Attendance with schema validator.");

// ------------------------------------------------------------------------------
// 9. COLLECTION: Examinations
// ------------------------------------------------------------------------------
dropCollectionIfExists("Examinations");
db.createCollection("Examinations", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["examName", "examType", "courseId", "semesterId", "maxInternalMarks", "maxExternalMarks", "totalMaxMarks"],
            properties: {
                _id: { bsonType: "objectId" },
                examName: {
                    bsonType: "string",
                    description: "Title of exam (e.g., 'Mid-Term Exam Fall 2024') - required"
                },
                examType: {
                    enum: ["Internal", "External", "Mid-Term", "Final", "Practical"],
                    description: "Category of assessment - required"
                },
                courseId: {
                    bsonType: "objectId",
                    description: "Reference to Courses - required"
                },
                semesterId: {
                    bsonType: "objectId",
                    description: "Reference to Semesters - required"
                },
                examDate: { bsonType: "date" },
                maxInternalMarks: {
                    bsonType: ["double", "int"],
                    minimum: 0
                },
                maxExternalMarks: {
                    bsonType: ["double", "int"],
                    minimum: 0
                },
                totalMaxMarks: {
                    bsonType: ["double", "int"],
                    minimum: 0
                },
                createdAt: { bsonType: "date" }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});
print("Created collection: Examinations with schema validator.");

// ------------------------------------------------------------------------------
// 10. COLLECTION: Marks
// ------------------------------------------------------------------------------
dropCollectionIfExists("Marks");
db.createCollection("Marks", {
    validator: {
        $jsonSchema: {
            bsonType: "object",
            required: ["examId", "studentId", "courseId", "internalMarks", "externalMarks", "totalMarks", "grade", "gradePoint", "status"],
            properties: {
                _id: { bsonType: "objectId" },
                examId: {
                    bsonType: "objectId",
                    description: "Reference to Examinations - required"
                },
                studentId: {
                    bsonType: "objectId",
                    description: "Reference to Students - required"
                },
                courseId: {
                    bsonType: "objectId",
                    description: "Reference to Courses - required"
                },
                internalMarks: {
                    bsonType: ["double", "int"],
                    minimum: 0,
                    maximum: 100
                },
                externalMarks: {
                    bsonType: ["double", "int"],
                    minimum: 0,
                    maximum: 100
                },
                totalMarks: {
                    bsonType: ["double", "int"],
                    minimum: 0,
                    maximum: 100
                },
                grade: {
                    enum: ["O", "A+", "A", "B+", "B", "C", "F", "AB"],
                    description: "Letter grade awarded - required"
                },
                gradePoint: {
                    bsonType: ["double", "int"],
                    minimum: 0.0,
                    maximum: 10.0
                },
                status: {
                    enum: ["Pass", "Fail", "Absent"],
                    description: "Result determination - required"
                },
                evaluationDate: { bsonType: "date" },
                comments: { bsonType: "string" },
                createdAt: { bsonType: "date" }
            }
        }
    },
    validationLevel: "strict",
    validationAction: "error"
});
print("Created collection: Marks with schema validator.");

print("==================================================================");
print("All 10 Collections successfully configured with JSON Schema Validators!");
print("==================================================================");
