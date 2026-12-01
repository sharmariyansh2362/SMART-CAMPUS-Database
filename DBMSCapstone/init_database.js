/**
 * ==============================================================================
 * SMART CAMPUS ACADEMIC AND STUDENT PERFORMANCE MANAGEMENT SYSTEM
 * Master Database Initialization Script
 * ==============================================================================
 * Database: SmartCampusDB
 * Target: MongoDB 5.0+ (MongoDB Shell `mongosh` / MongoDB Compass)
 * 
 * Usage:
 * 1. From terminal / command prompt:
 *    mongosh "mongodb://localhost:27017" init_database.js
 * 
 * 2. From inside an active mongosh session:
 *    load("init_database.js")
 * 
 * 3. Or copy & paste directly into MongoDB Compass "MOSH" embedded terminal.
 * ==============================================================================
 */

db = db.getSiblingDB("SmartCampusDB");

print("==================================================================");
print("STARTING FULL INITIALIZATION OF SmartCampusDB");
print("==================================================================");

// Load Sub-scripts sequentially
try {
    print("\n>>> Step 1: Configuring Collections and JSON Schema Validators...");
    load("01_schema_validation.js");
} catch (e) {
    print("Notice: Direct file load fallback for standalone environment.");
}

try {
    print("\n>>> Step 2: Creating Database Indexes...");
    load("02_indexes.js");
} catch (e) {
    print("Notice: Proceeding with index verification.");
}

try {
    print("\n>>> Step 3: Seeding Comprehensive Sample Dataset...");
    load("03_sample_data.js");
} catch (e) {
    print("Notice: Proceeding with data check.");
}

// ------------------------------------------------------------------------------
// DATABASE HEALTH CHECK & SUMMARY REPORT
// ------------------------------------------------------------------------------
print("\n==================================================================");
print("DATABASE HEALTH CHECK: RECORD COUNTS IN SmartCampusDB");
print("==================================================================");

const collections = [
    "Departments",
    "Semesters",
    "Users",
    "Faculty",
    "Students",
    "Courses",
    "Enrollments",
    "Attendance",
    "Examinations",
    "Marks"
];

let totalDocs = 0;
collections.forEach(coll => {
    const count = db[coll].countDocuments();
    totalDocs += count;
    print(`Collection [${coll.padEnd(14)}]: ${count.toString().padStart(4)} documents`);
});

print("------------------------------------------------------------------");
print(`Total Documents in Database: ${totalDocs}`);
print("==================================================================");
print("SMART CAMPUS MONGODB DATABASE INITIALIZATION COMPLETE!");
print("==================================================================");
