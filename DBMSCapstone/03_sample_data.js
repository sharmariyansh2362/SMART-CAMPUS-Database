/**
 * ==============================================================================
 * SMART CAMPUS ACADEMIC AND STUDENT PERFORMANCE MANAGEMENT SYSTEM
 * MongoDB Realistic Sample Data Insertion Script
 * ==============================================================================
 * Database: SmartCampusDB
 * Target: MongoDB 5.0+ (MongoDB Shell `mongosh` / MongoDB Compass)
 * 
 * Features:
 * - 4 Departments (CSE, ECE, ME, IT)
 * - 3 Semesters (Semester 1, Semester 3, Semester 5)
 * - 6 Faculty members with designations, specializations, and dept references
 * - 20 Students with embedded address & guardian info, roll numbers, and contact details
 * - 8 Courses with credits, syllabus modules, faculty & dept references
 * - Realistic Enrollments (Students -> Courses -> Semesters)
 * - Daily Attendance logs (with realistic attendance percentages, including < 75% defaulters)
 * - Examinations & Marks (Internal, External, Grades, Points, Pass/Fail statuses)
 * - Users collection with Admin, Faculty, and Student accounts
 * ==============================================================================
 */

db = db.getSiblingDB("SmartCampusDB");

print("==================================================================");
print("Seeding Sample Data for: SmartCampusDB");
print("==================================================================");

// Clear any existing documents before seeding
db.Marks.deleteMany({});
db.Examinations.deleteMany({});
db.Attendance.deleteMany({});
db.Enrollments.deleteMany({});
db.Courses.deleteMany({});
db.Students.deleteMany({});
db.Faculty.deleteMany({});
db.Users.deleteMany({});
db.Semesters.deleteMany({});
db.Departments.deleteMany({});

// ------------------------------------------------------------------------------
// CONSTANT OBJECT IDs FOR REFERENTIAL INTEGRITY
// ------------------------------------------------------------------------------
// Departments
const deptCSE = ObjectId("65a000000000000000000101");
const deptECE = ObjectId("65a000000000000000000102");
const deptME  = ObjectId("65a000000000000000000103");
const deptIT  = ObjectId("65a000000000000000000104");

// Semesters
const sem1 = ObjectId("65a000000000000000000201");
const sem3 = ObjectId("65a000000000000000000202");
const sem5 = ObjectId("65a000000000000000000203");

// Faculty
const fac1 = ObjectId("65a000000000000000000301"); // Dr. Anand Sharma (CSE)
const fac2 = ObjectId("65a000000000000000000302"); // Prof. Neeta Patel (CSE)
const fac3 = ObjectId("65a000000000000000000303"); // Dr. Rajesh Verma (ECE)
const fac4 = ObjectId("65a000000000000000000304"); // Prof. Suresh Reddy (ME)
const fac5 = ObjectId("65a000000000000000000305"); // Dr. Meera Nair (IT)
const fac6 = ObjectId("65a000000000000000000306"); // Prof. Amit Saxena (CSE)

// Courses
const crs1 = ObjectId("65a000000000000000000401"); // CS501: DBMS
const crs2 = ObjectId("65a000000000000000000402"); // CS502: Computer Networks
const crs3 = ObjectId("65a000000000000000000403"); // CS503: Theory of Computation
const crs4 = ObjectId("65a000000000000000000404"); // CS504: Web Technologies
const crs5 = ObjectId("65a000000000000000000405"); // EC501: Digital Signal Processing
const crs6 = ObjectId("65a000000000000000000406"); // ME501: Thermodynamics & Heat Transfer
const crs7 = ObjectId("65a000000000000000000407"); // IT501: Cloud Computing & DevOps
const crs8 = ObjectId("65a000000000000000000408"); // CS301: Data Structures & Algorithms

// 20 Students
const stu = [];
for (let i = 1; i <= 20; i++) {
    const hex = i.toString(16).padStart(2, "0");
    stu.push(ObjectId(`65a0000000000000000005${hex}`));
}

// ------------------------------------------------------------------------------
// 1. INSERT DEPARTMENTS (4 Departments)
// ------------------------------------------------------------------------------
db.Departments.insertMany([
    {
        _id: deptCSE,
        departmentCode: "CSE",
        departmentName: "Computer Science and Engineering",
        hodName: "Dr. Anand Sharma",
        establishedYear: NumberInt(2002),
        contactEmail: "hod.cse@smartcampus.edu",
        createdAt: new Date("2024-01-01")
    },
    {
        _id: deptECE,
        departmentCode: "ECE",
        departmentName: "Electronics and Communication Engineering",
        hodName: "Dr. Rajesh Verma",
        establishedYear: NumberInt(2004),
        contactEmail: "hod.ece@smartcampus.edu",
        createdAt: new Date("2024-01-01")
    },
    {
        _id: deptME,
        departmentCode: "ME",
        departmentName: "Mechanical Engineering",
        hodName: "Prof. Suresh Reddy",
        establishedYear: NumberInt(2005),
        contactEmail: "hod.me@smartcampus.edu",
        createdAt: new Date("2024-01-01")
    },
    {
        _id: deptIT,
        departmentCode: "IT",
        departmentName: "Information Technology",
        hodName: "Dr. Meera Nair",
        establishedYear: NumberInt(2008),
        contactEmail: "hod.it@smartcampus.edu",
        createdAt: new Date("2024-01-01")
    }
]);
print("Seeded Departments: 4 records");

// ------------------------------------------------------------------------------
// 2. INSERT SEMESTERS (3 Semesters)
// ------------------------------------------------------------------------------
db.Semesters.insertMany([
    {
        _id: sem1,
        semesterName: "Semester 1 (Fall 2024)",
        semesterNumber: NumberInt(1),
        academicYear: "2024-2025",
        isActive: false,
        startDate: new Date("2024-08-01"),
        endDate: new Date("2024-12-15"),
        createdAt: new Date("2024-01-01")
    },
    {
        _id: sem3,
        semesterName: "Semester 3 (Fall 2024)",
        semesterNumber: NumberInt(3),
        academicYear: "2024-2025",
        isActive: false,
        startDate: new Date("2024-08-01"),
        endDate: new Date("2024-12-15"),
        createdAt: new Date("2024-01-01")
    },
    {
        _id: sem5,
        semesterName: "Semester 5 (Fall 2024)",
        semesterNumber: NumberInt(5),
        academicYear: "2024-2025",
        isActive: true,
        startDate: new Date("2024-08-01"),
        endDate: new Date("2024-12-15"),
        createdAt: new Date("2024-01-01")
    }
]);
print("Seeded Semesters: 3 records");

// ------------------------------------------------------------------------------
// 3. INSERT USERS (Admin, Faculty, Student roles)
// ------------------------------------------------------------------------------
db.Users.insertMany([
    {
        _id: ObjectId("65a000000000000000000601"),
        username: "admin",
        email: "admin@smartcampus.edu",
        passwordHash: "$2b$10$wT8KzQ8U3x6oZ6C/bKkX3O7Xk1Vb8W0Rj8WbS6L0T0fK1uJ2uL0K2",
        role: "Admin",
        status: "Active",
        createdAt: new Date("2024-01-01")
    },
    {
        _id: ObjectId("65a000000000000000000602"),
        username: "dr_sharma",
        email: "asharma@smartcampus.edu",
        passwordHash: "$2b$10$wT8KzQ8U3x6oZ6C/bKkX3O7Xk1Vb8W0Rj8WbS6L0T0fK1uJ2uL0K2",
        role: "Faculty",
        status: "Active",
        profileRef: fac1,
        createdAt: new Date("2024-01-01")
    },
    {
        _id: ObjectId("65a000000000000000000603"),
        username: "aarav_sharma",
        email: "aarav.s@student.edu",
        passwordHash: "$2b$10$wT8KzQ8U3x6oZ6C/bKkX3O7Xk1Vb8W0Rj8WbS6L0T0fK1uJ2uL0K2",
        role: "Student",
        status: "Active",
        profileRef: stu[0],
        createdAt: new Date("2024-01-01")
    }
]);
print("Seeded Users: Accounts initialized");

// ------------------------------------------------------------------------------
// 4. INSERT FACULTY (6 Faculty Members)
// ------------------------------------------------------------------------------
db.Faculty.insertMany([
    {
        _id: fac1,
        userId: ObjectId("65a000000000000000000602"),
        facultyCode: "FAC101",
        firstName: "Anand",
        lastName: "Sharma",
        email: "asharma@smartcampus.edu",
        phone: "+91 9876543210",
        departmentId: deptCSE,
        designation: "Professor",
        specialization: ["Database Systems", "Big Data", "Distributed Computing"],
        joiningDate: new Date("2016-07-15"),
        experienceYears: NumberInt(16),
        createdAt: new Date("2024-01-01")
    },
    {
        _id: fac2,
        facultyCode: "FAC102",
        firstName: "Neeta",
        lastName: "Patel",
        email: "npatel@smartcampus.edu",
        phone: "+91 9876543211",
        departmentId: deptCSE,
        designation: "Associate Professor",
        specialization: ["Computer Networks", "Cyber Security", "IoT"],
        joiningDate: new Date("2018-08-01"),
        experienceYears: NumberInt(12),
        createdAt: new Date("2024-01-01")
    },
    {
        _id: fac3,
        facultyCode: "FAC103",
        firstName: "Rajesh",
        lastName: "Verma",
        email: "rverma@smartcampus.edu",
        phone: "+91 9876543212",
        departmentId: deptECE,
        designation: "Professor",
        specialization: ["Digital Signal Processing", "VLSI Design", "Embedded Systems"],
        joiningDate: new Date("2015-01-10"),
        experienceYears: NumberInt(18),
        createdAt: new Date("2024-01-01")
    },
    {
        _id: fac4,
        facultyCode: "FAC104",
        firstName: "Suresh",
        lastName: "Reddy",
        email: "sreddy@smartcampus.edu",
        phone: "+91 9876543213",
        departmentId: deptME,
        designation: "Associate Professor",
        specialization: ["Thermodynamics", "Computational Fluid Dynamics", "CAD/CAM"],
        joiningDate: new Date("2017-09-20"),
        experienceYears: NumberInt(14),
        createdAt: new Date("2024-01-01")
    },
    {
        _id: fac5,
        facultyCode: "FAC105",
        firstName: "Meera",
        lastName: "Nair",
        email: "mnair@smartcampus.edu",
        phone: "+91 9876543214",
        departmentId: deptIT,
        designation: "Assistant Professor",
        specialization: ["Cloud Architecture", "DevOps", "Microservices"],
        joiningDate: new Date("2020-03-15"),
        experienceYears: NumberInt(8),
        createdAt: new Date("2024-01-01")
    },
    {
        _id: fac6,
        facultyCode: "FAC106",
        firstName: "Amit",
        lastName: "Saxena",
        email: "asaxena@smartcampus.edu",
        phone: "+91 9876543215",
        departmentId: deptCSE,
        designation: "Assistant Professor",
        specialization: ["Automata Theory", "Compiler Design", "Algorithms"],
        joiningDate: new Date("2021-06-10"),
        experienceYears: NumberInt(7),
        createdAt: new Date("2024-01-01")
    }
]);
print("Seeded Faculty: 6 records");

// ------------------------------------------------------------------------------
// 5. INSERT COURSES (8 Courses)
// ------------------------------------------------------------------------------
db.Courses.insertMany([
    {
        _id: crs1,
        courseCode: "CS501",
        courseName: "Database Management Systems",
        credits: NumberInt(4),
        departmentId: deptCSE,
        facultyId: fac1,
        semesterNumber: NumberInt(5),
        syllabusModules: ["ER & Relational Modeling", "Advanced SQL & Views", "Normalization (1NF-BCNF)", "Transactions & Concurrency", "NoSQL & MongoDB Architecture"],
        description: "Covers relational database theory, SQL optimization, MongoDB document store, and ACID transactions.",
        createdAt: new Date("2024-01-01")
    },
    {
        _id: crs2,
        courseCode: "CS502",
        courseName: "Computer Networks",
        credits: NumberInt(4),
        departmentId: deptCSE,
        facultyId: fac2,
        semesterNumber: NumberInt(5),
        syllabusModules: ["Physical & Data Link Layer", "Network Layer & Subnetting", "Routing Protocols (OSPF, BGP)", "TCP/UDP Transport", "Application Layer Protocols"],
        description: "Study of network architectures, protocol stacks, packet switching, and socket communications.",
        createdAt: new Date("2024-01-01")
    },
    {
        _id: crs3,
        courseCode: "CS503",
        courseName: "Theory of Computation",
        credits: NumberInt(3),
        departmentId: deptCSE,
        facultyId: fac6,
        semesterNumber: NumberInt(5),
        syllabusModules: ["Finite Automata (DFA/NFA)", "Regular Expressions", "Context-Free Grammars & Pushdown Automata", "Turing Machines", "Decidability & Complexity"],
        description: "Theoretical models of computation, formal languages, grammar transformations, and undecidability.",
        createdAt: new Date("2024-01-01")
    },
    {
        _id: crs4,
        courseCode: "CS504",
        courseName: "Web Technologies & Modern Frameworks",
        credits: NumberInt(3),
        departmentId: deptCSE,
        facultyId: fac1,
        semesterNumber: NumberInt(5),
        syllabusModules: ["Modern JavaScript (ES6+)", "React.js State Management", "Node.js & Express REST APIs", "JWT Authentication", "Full-Stack Deployment"],
        description: "End-to-end web architecture, component-driven UI, async state management, and robust backend APIs.",
        createdAt: new Date("2024-01-01")
    },
    {
        _id: crs5,
        courseCode: "EC501",
        courseName: "Digital Signal Processing",
        credits: NumberInt(4),
        departmentId: deptECE,
        facultyId: fac3,
        semesterNumber: NumberInt(5),
        syllabusModules: ["Discrete-Time Signals & Systems", "Z-Transform & DFT", "Fast Fourier Transform (FFT)", "IIR & FIR Filter Design", "DSP Processors"],
        description: "Mathematical transforms, filter design, frequency analysis, and real-time audio/signal manipulation.",
        createdAt: new Date("2024-01-01")
    },
    {
        _id: crs6,
        courseCode: "ME501",
        courseName: "Thermodynamics & Heat Transfer",
        credits: NumberInt(4),
        departmentId: deptME,
        facultyId: fac4,
        semesterNumber: NumberInt(5),
        syllabusModules: ["Laws of Thermodynamics", "Air Standard & Steam Cycles", "Conduction & Fins", "Convection Mechanisms", "Radiation & Heat Exchangers"],
        description: "Principles of energy conservation, heat engines, refrigeration, and multi-mode heat transfer systems.",
        createdAt: new Date("2024-01-01")
    },
    {
        _id: crs7,
        courseCode: "IT501",
        courseName: "Cloud Computing & DevOps",
        credits: NumberInt(3),
        departmentId: deptIT,
        facultyId: fac5,
        semesterNumber: NumberInt(5),
        syllabusModules: ["Cloud Service Models (IaaS, PaaS)", "Docker Containerization", "Kubernetes Orchestration", "CI/CD Pipeline Automation", "Infrastructure as Code"],
        description: "Enterprise cloud native development, automated testing, container clustering, and DevOps workflows.",
        createdAt: new Date("2024-01-01")
    },
    {
        _id: crs8,
        courseCode: "CS301",
        courseName: "Data Structures & Algorithms",
        credits: NumberInt(4),
        departmentId: deptCSE,
        facultyId: fac2,
        semesterNumber: NumberInt(3),
        syllabusModules: ["Linear Data Structures", "Trees & Binary Search Trees", "Graphs & Shortest Path", "Dynamic Programming", "Sorting & Searching Complexity"],
        description: "Foundational computer science data structures, asymptotic notation, and algorithm design paradigms.",
        createdAt: new Date("2024-01-01")
    }
]);
print("Seeded Courses: 8 records");

// ------------------------------------------------------------------------------
// 6. INSERT STUDENTS (20 Students with Embedded Documents)
// ------------------------------------------------------------------------------
const studentList = [
    {
        _id: stu[0],
        userId: ObjectId("65a000000000000000000603"),
        studentRoll: "STU2022001",
        firstName: "Aarav",
        lastName: "Sharma",
        email: "aarav.s@student.edu",
        phone: "+91 9123456780",
        departmentId: deptCSE,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Male",
        dateOfBirth: new Date("2004-03-12"),
        address: { street: "B-42 Sector 62", city: "Noida", state: "Uttar Pradesh", pincode: "201309" },
        guardian: { guardianName: "Rakesh Sharma", relation: "Father", phone: "+91 9811122233" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[1],
        studentRoll: "STU2022002",
        firstName: "Diya",
        lastName: "Kapoor",
        email: "diya.k@student.edu",
        phone: "+91 9123456781",
        departmentId: deptCSE,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Female",
        dateOfBirth: new Date("2004-07-25"),
        address: { street: "Flat 104, Green Valley", city: "Bangalore", state: "Karnataka", pincode: "560001" },
        guardian: { guardianName: "Sunil Kapoor", relation: "Father", phone: "+91 9822233344" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[2],
        studentRoll: "STU2022003",
        firstName: "Rohan",
        lastName: "Gupta",
        email: "rohan.g@student.edu",
        phone: "+91 9123456782",
        departmentId: deptCSE,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Male",
        dateOfBirth: new Date("2003-11-18"),
        address: { street: "House 56, Malviya Nagar", city: "Jaipur", state: "Rajasthan", pincode: "302017" },
        guardian: { guardianName: "Mahesh Gupta", relation: "Father", phone: "+91 9833344455" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[3],
        studentRoll: "STU2022004",
        firstName: "Ananya",
        lastName: "Sen",
        email: "ananya.s@student.edu",
        phone: "+91 9123456783",
        departmentId: deptECE,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Female",
        dateOfBirth: new Date("2004-05-30"),
        address: { street: "78 Lakeview Road, Salt Lake", city: "Kolkata", state: "West Bengal", pincode: "700091" },
        guardian: { guardianName: "Debashis Sen", relation: "Father", phone: "+91 9844455566" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[4],
        studentRoll: "STU2022005",
        firstName: "Vikram",
        lastName: "Singh",
        email: "vikram.s@student.edu",
        phone: "+91 9123456784",
        departmentId: deptME,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Male",
        dateOfBirth: new Date("2003-09-09"),
        address: { street: "12 Civil Lines", city: "Kanpur", state: "Uttar Pradesh", pincode: "208001" },
        guardian: { guardianName: "Balwant Singh", relation: "Father", phone: "+91 9855566677" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[5],
        studentRoll: "STU2022006",
        firstName: "Priya",
        lastName: "Menon",
        email: "priya.m@student.edu",
        phone: "+91 9123456785",
        departmentId: deptCSE,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Female",
        dateOfBirth: new Date("2004-02-14"),
        address: { street: "Marine Drive Apt 202", city: "Kochi", state: "Kerala", pincode: "682011" },
        guardian: { guardianName: "Gopal Menon", relation: "Father", phone: "+91 9866677788" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[6],
        studentRoll: "STU2022007",
        firstName: "Kabir",
        lastName: "Deshmukh",
        email: "kabir.d@student.edu",
        phone: "+91 9123456786",
        departmentId: deptCSE,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Male",
        dateOfBirth: new Date("2004-06-21"),
        address: { street: "FC Road, Shivajinagar", city: "Pune", state: "Maharashtra", pincode: "411005" },
        guardian: { guardianName: "Sanjay Deshmukh", relation: "Father", phone: "+91 9877788899" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[7],
        studentRoll: "STU2022008",
        firstName: "Sneha",
        lastName: "Rao",
        email: "sneha.r@student.edu",
        phone: "+91 9123456787",
        departmentId: deptIT,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Female",
        dateOfBirth: new Date("2004-10-05"),
        address: { street: "Banjara Hills Rd 10", city: "Hyderabad", state: "Telangana", pincode: "500034" },
        guardian: { guardianName: "K. V. Rao", relation: "Father", phone: "+91 9888899900" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[8],
        studentRoll: "STU2022009",
        firstName: "Aditya",
        lastName: "Joshi",
        email: "aditya.j@student.edu",
        phone: "+91 9123456788",
        departmentId: deptECE,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Male",
        dateOfBirth: new Date("2003-12-01"),
        address: { street: "Drive-In Road", city: "Ahmedabad", state: "Gujarat", pincode: "380054" },
        guardian: { guardianName: "Prakash Joshi", relation: "Father", phone: "+91 9899900011" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[9],
        studentRoll: "STU2022010",
        firstName: "Tanvi",
        lastName: "Chopra",
        email: "tanvi.c@student.edu",
        phone: "+91 9123456789",
        departmentId: deptCSE,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Female",
        dateOfBirth: new Date("2004-08-16"),
        address: { street: "Sector 17-C", city: "Chandigarh", state: "Punjab", pincode: "160017" },
        guardian: { guardianName: "Harish Chopra", relation: "Father", phone: "+91 9800011122" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[10],
        studentRoll: "STU2022011",
        firstName: "Ishaan",
        lastName: "Malhotra",
        email: "ishaan.m@student.edu",
        phone: "+91 9123456790",
        departmentId: deptCSE,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Male",
        dateOfBirth: new Date("2004-04-18"),
        address: { street: "GK-1 M Block", city: "New Delhi", state: "Delhi", pincode: "110048" },
        guardian: { guardianName: "Rajiv Malhotra", relation: "Father", phone: "+91 9811133355" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[11],
        studentRoll: "STU2022012",
        firstName: "Meera",
        lastName: "Bose",
        email: "meera.b@student.edu",
        phone: "+91 9123456791",
        departmentId: deptCSE,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Female",
        dateOfBirth: new Date("2004-09-10"),
        address: { street: "Gariahat Road", city: "Kolkata", state: "West Bengal", pincode: "700019" },
        guardian: { guardianName: "Subir Bose", relation: "Father", phone: "+91 9822244466" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[12],
        studentRoll: "STU2022013",
        firstName: "Aryan",
        lastName: "Tiwari",
        email: "aryan.t@student.edu",
        phone: "+91 9123456792",
        departmentId: deptME,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Male",
        dateOfBirth: new Date("2003-08-04"),
        address: { street: "Aliganj Sector D", city: "Lucknow", state: "Uttar Pradesh", pincode: "226024" },
        guardian: { guardianName: "Narendra Tiwari", relation: "Father", phone: "+91 9833355577" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[13],
        studentRoll: "STU2022014",
        firstName: "Riya",
        lastName: "Bhardwaj",
        email: "riya.b@student.edu",
        phone: "+91 9123456793",
        departmentId: deptIT,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Female",
        dateOfBirth: new Date("2004-11-22"),
        address: { street: "Indiranagar 100ft Road", city: "Bangalore", state: "Karnataka", pincode: "560038" },
        guardian: { guardianName: "Vinod Bhardwaj", relation: "Father", phone: "+91 9844466688" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[14],
        studentRoll: "STU2022015",
        firstName: "Karan",
        lastName: "Bhatia",
        email: "karan.b@student.edu",
        phone: "+91 9123456794",
        departmentId: deptECE,
        currentSemesterId: sem5,
        enrollmentYear: NumberInt(2022),
        gender: "Male",
        dateOfBirth: new Date("2004-01-19"),
        address: { street: "Lajpat Nagar IV", city: "New Delhi", state: "Delhi", pincode: "110024" },
        guardian: { guardianName: "Ashok Bhatia", relation: "Father", phone: "+91 9855577799" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[15],
        studentRoll: "STU2023016",
        firstName: "Sanya",
        lastName: "Mirza",
        email: "sanya.m@student.edu",
        phone: "+91 9123456795",
        departmentId: deptCSE,
        currentSemesterId: sem3,
        enrollmentYear: NumberInt(2023),
        gender: "Female",
        dateOfBirth: new Date("2005-06-15"),
        address: { street: "Jubilee Hills", city: "Hyderabad", state: "Telangana", pincode: "500033" },
        guardian: { guardianName: "Imran Mirza", relation: "Father", phone: "+91 9866688800" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[16],
        studentRoll: "STU2023017",
        firstName: "Kunal",
        lastName: "Mehta",
        email: "kunal.m@student.edu",
        phone: "+91 9123456796",
        departmentId: deptCSE,
        currentSemesterId: sem3,
        enrollmentYear: NumberInt(2023),
        gender: "Male",
        dateOfBirth: new Date("2005-03-29"),
        address: { street: "Bandra West", city: "Mumbai", state: "Maharashtra", pincode: "400050" },
        guardian: { guardianName: "Nitin Mehta", relation: "Father", phone: "+91 9877799911" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[17],
        studentRoll: "STU2024018",
        firstName: "Pooja",
        lastName: "Hegde",
        email: "pooja.h@student.edu",
        phone: "+91 9123456797",
        departmentId: deptECE,
        currentSemesterId: sem1,
        enrollmentYear: NumberInt(2024),
        gender: "Female",
        dateOfBirth: new Date("2006-05-11"),
        address: { street: "Malleshwaram 8th Cross", city: "Bangalore", state: "Karnataka", pincode: "560003" },
        guardian: { guardianName: "Manjunath Hegde", relation: "Father", phone: "+91 9888800022" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[18],
        studentRoll: "STU2024019",
        firstName: "Varun",
        lastName: "Dhawan",
        email: "varun.d@student.edu",
        phone: "+91 9123456798",
        departmentId: deptME,
        currentSemesterId: sem1,
        enrollmentYear: NumberInt(2024),
        gender: "Male",
        dateOfBirth: new Date("2006-08-20"),
        address: { street: "Civil Lines", city: "Nagpur", state: "Maharashtra", pincode: "440001" },
        guardian: { guardianName: "David Dhawan", relation: "Father", phone: "+91 9899911133" },
        createdAt: new Date("2024-01-01")
    },
    {
        _id: stu[19],
        studentRoll: "STU2024020",
        firstName: "Neha",
        lastName: "Kakkar",
        email: "neha.k@student.edu",
        phone: "+91 9123456799",
        departmentId: deptIT,
        currentSemesterId: sem1,
        enrollmentYear: NumberInt(2024),
        gender: "Female",
        dateOfBirth: new Date("2006-10-14"),
        address: { street: "Rishikesh Road", city: "Dehradun", state: "Uttarakhand", pincode: "248001" },
        guardian: { guardianName: "Jaideep Kakkar", relation: "Father", phone: "+91 9800022244" },
        createdAt: new Date("2024-01-01")
    }
];

db.Students.insertMany(studentList);
print("Seeded Students: 20 records (with embedded Address and Guardian)");

// ------------------------------------------------------------------------------
// 7. INSERT ENROLLMENTS
// ------------------------------------------------------------------------------
const enrollmentsList = [];

// CSE Semester 5 students enrolled in CS501, CS502, CS503, CS504
const cseSem5Students = [stu[0], stu[1], stu[2], stu[5], stu[6], stu[9], stu[10], stu[11]];
const cseCourses = [crs1, crs2, crs3, crs4];

cseSem5Students.forEach(sId => {
    cseCourses.forEach(cId => {
        enrollmentsList.push({
            studentId: sId,
            courseId: cId,
            semesterId: sem5,
            enrollmentDate: new Date("2024-08-05"),
            status: "Enrolled",
            createdAt: new Date("2024-08-05")
        });
    });
});

// ECE Semester 5 students enrolled in EC501
[stu[3], stu[8], stu[14]].forEach(sId => {
    enrollmentsList.push({
        studentId: sId,
        courseId: crs5,
        semesterId: sem5,
        enrollmentDate: new Date("2024-08-05"),
        status: "Enrolled",
        createdAt: new Date("2024-08-05")
    });
});

// ME Semester 5 students enrolled in ME501
[stu[4], stu[12]].forEach(sId => {
    enrollmentsList.push({
        studentId: sId,
        courseId: crs6,
        semesterId: sem5,
        enrollmentDate: new Date("2024-08-05"),
        status: "Enrolled",
        createdAt: new Date("2024-08-05")
    });
});

// IT Semester 5 students enrolled in IT501
[stu[7], stu[13]].forEach(sId => {
    enrollmentsList.push({
        studentId: sId,
        courseId: crs7,
        semesterId: sem5,
        enrollmentDate: new Date("2024-08-05"),
        status: "Enrolled",
        createdAt: new Date("2024-08-05")
    });
});

// Semester 3 students enrolled in CS301
[stu[15], stu[16]].forEach(sId => {
    enrollmentsList.push({
        studentId: sId,
        courseId: crs8,
        semesterId: sem3,
        enrollmentDate: new Date("2024-08-05"),
        status: "Enrolled",
        createdAt: new Date("2024-08-05")
    });
});

db.Enrollments.insertMany(enrollmentsList);
print(`Seeded Enrollments: ${enrollmentsList.length} records`);

// ------------------------------------------------------------------------------
// 8. INSERT EXAMINATIONS
// ------------------------------------------------------------------------------
const exam1 = ObjectId("65a000000000000000000701");
const exam2 = ObjectId("65a000000000000000000702");
const exam3 = ObjectId("65a000000000000000000703");
const exam4 = ObjectId("65a000000000000000000704");

db.Examinations.insertMany([
    {
        _id: exam1,
        examName: "Mid-Term Examination: Database Systems",
        examType: "Mid-Term",
        courseId: crs1,
        semesterId: sem5,
        examDate: new Date("2024-10-10"),
        maxInternalMarks: 40.0,
        maxExternalMarks: 60.0,
        totalMaxMarks: 100.0,
        createdAt: new Date("2024-09-15")
    },
    {
        _id: exam2,
        examName: "Mid-Term Examination: Computer Networks",
        examType: "Mid-Term",
        courseId: crs2,
        semesterId: sem5,
        examDate: new Date("2024-10-12"),
        maxInternalMarks: 40.0,
        maxExternalMarks: 60.0,
        totalMaxMarks: 100.0,
        createdAt: new Date("2024-09-15")
    },
    {
        _id: exam3,
        examName: "Mid-Term Examination: Web Technologies",
        examType: "Mid-Term",
        courseId: crs4,
        semesterId: sem5,
        examDate: new Date("2024-10-14"),
        maxInternalMarks: 40.0,
        maxExternalMarks: 60.0,
        totalMaxMarks: 100.0,
        createdAt: new Date("2024-09-15")
    },
    {
        _id: exam4,
        examName: "Mid-Term Examination: Digital Signal Processing",
        examType: "Mid-Term",
        courseId: crs5,
        semesterId: sem5,
        examDate: new Date("2024-10-15"),
        maxInternalMarks: 40.0,
        maxExternalMarks: 60.0,
        totalMaxMarks: 100.0,
        createdAt: new Date("2024-09-15")
    }
]);
print("Seeded Examinations: 4 records");

// ------------------------------------------------------------------------------
// 9. INSERT MARKS
// ------------------------------------------------------------------------------
const marksList = [
    // Student 1 (Aarav Sharma) - High Achiever
    {
        examId: exam1, studentId: stu[0], courseId: crs1,
        internalMarks: 37.0, externalMarks: 55.0, totalMarks: 92.0,
        grade: "O", gradePoint: 10.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Exceptional mastery of MongoDB aggregation and indexing",
        createdAt: new Date("2024-10-20")
    },
    {
        examId: exam2, studentId: stu[0], courseId: crs2,
        internalMarks: 36.0, externalMarks: 52.0, totalMarks: 88.0,
        grade: "A+", gradePoint: 9.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Strong protocol analysis",
        createdAt: new Date("2024-10-20")
    },
    {
        examId: exam3, studentId: stu[0], courseId: crs4,
        internalMarks: 38.0, externalMarks: 52.0, totalMarks: 90.0,
        grade: "O", gradePoint: 10.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Excellent full-stack project",
        createdAt: new Date("2024-10-20")
    },

    // Student 2 (Diya Kapoor) - Top Ranker
    {
        examId: exam1, studentId: stu[1], courseId: crs1,
        internalMarks: 39.0, externalMarks: 57.0, totalMarks: 96.0,
        grade: "O", gradePoint: 10.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Highest score in database theory and validation",
        createdAt: new Date("2024-10-20")
    },
    {
        examId: exam2, studentId: stu[1], courseId: crs2,
        internalMarks: 38.0, externalMarks: 54.0, totalMarks: 92.0,
        grade: "O", gradePoint: 10.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Flawless subnetting and TCP flow analysis",
        createdAt: new Date("2024-10-20")
    },
    {
        examId: exam3, studentId: stu[1], courseId: crs4,
        internalMarks: 39.0, externalMarks: 56.0, totalMarks: 95.0,
        grade: "O", gradePoint: 10.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Outstanding architecture and design",
        createdAt: new Date("2024-10-20")
    },

    // Student 3 (Rohan Gupta) - Academic Defaulter / Failed Subjects
    {
        examId: exam1, studentId: stu[2], courseId: crs1,
        internalMarks: 14.0, externalMarks: 18.0, totalMarks: 32.0,
        grade: "F", gradePoint: 0.0, status: "Fail",
        evaluationDate: new Date("2024-10-20"), comments: "External marks below passing threshold (min 21 required)",
        createdAt: new Date("2024-10-20")
    },
    {
        examId: exam2, studentId: stu[2], courseId: crs2,
        internalMarks: 18.0, externalMarks: 20.0, totalMarks: 38.0,
        grade: "F", gradePoint: 0.0, status: "Fail",
        evaluationDate: new Date("2024-10-20"), comments: "Failed in packet routing and total score",
        createdAt: new Date("2024-10-20")
    },
    {
        examId: exam3, studentId: stu[2], courseId: crs4,
        internalMarks: 20.0, externalMarks: 22.0, totalMarks: 42.0,
        grade: "C", gradePoint: 5.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Marginal pass in web technologies",
        createdAt: new Date("2024-10-20")
    },

    // Student 6 (Priya Menon) - Good Performer
    {
        examId: exam1, studentId: stu[5], courseId: crs1,
        internalMarks: 31.0, externalMarks: 45.0, totalMarks: 76.0,
        grade: "A", gradePoint: 8.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Very consistent answers",
        createdAt: new Date("2024-10-20")
    },
    {
        examId: exam2, studentId: stu[5], courseId: crs2,
        internalMarks: 30.0, externalMarks: 44.0, totalMarks: 74.0,
        grade: "A", gradePoint: 8.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Good clarity in network layers",
        createdAt: new Date("2024-10-20")
    },

    // Student 7 (Kabir Deshmukh) - Above Average
    {
        examId: exam1, studentId: stu[6], courseId: crs1,
        internalMarks: 34.0, externalMarks: 48.0, totalMarks: 82.0,
        grade: "A+", gradePoint: 9.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Strong database design",
        createdAt: new Date("2024-10-20")
    },
    {
        examId: exam3, studentId: stu[6], courseId: crs4,
        internalMarks: 33.0, externalMarks: 48.0, totalMarks: 81.0,
        grade: "A+", gradePoint: 9.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Clean UI component architecture",
        createdAt: new Date("2024-10-20")
    },

    // Student 10 (Tanvi Chopra) - High Performer
    {
        examId: exam1, studentId: stu[9], courseId: crs1,
        internalMarks: 36.0, externalMarks: 50.0, totalMarks: 86.0,
        grade: "A+", gradePoint: 9.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "High marks across all query sections",
        createdAt: new Date("2024-10-20")
    },
    {
        examId: exam2, studentId: stu[9], courseId: crs2,
        internalMarks: 35.0, externalMarks: 49.0, totalMarks: 84.0,
        grade: "A+", gradePoint: 9.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Solid analytical responses",
        createdAt: new Date("2024-10-20")
    },

    // ECE Student 4 (Ananya Sen)
    {
        examId: exam4, studentId: stu[3], courseId: crs5,
        internalMarks: 36.0, externalMarks: 53.0, totalMarks: 89.0,
        grade: "A+", gradePoint: 9.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Top score in discrete filter design",
        createdAt: new Date("2024-10-20")
    },

    // ECE Student 9 (Aditya Joshi)
    {
        examId: exam4, studentId: stu[8], courseId: crs5,
        internalMarks: 28.0, externalMarks: 40.0, totalMarks: 68.0,
        grade: "B+", gradePoint: 7.0, status: "Pass",
        evaluationDate: new Date("2024-10-20"), comments: "Good understanding of FFT algorithms",
        createdAt: new Date("2024-10-20")
    }
];

db.Marks.insertMany(marksList);
print(`Seeded Marks: ${marksList.length} records`);

// ------------------------------------------------------------------------------
// 10. INSERT ATTENDANCE (Over 10 dates to produce accurate % and Defaulters)
// ------------------------------------------------------------------------------
const dates = [
    "2024-11-04", "2024-11-05", "2024-11-06", "2024-11-07", "2024-11-08",
    "2024-11-11", "2024-11-12", "2024-11-13", "2024-11-14", "2024-11-15"
];

const attendanceList = [];

// For CS501 (DBMS) taught by fac1
dates.forEach((dStr, idx) => {
    const aDate = new Date(dStr);

    // Aarav Sharma: 100% Present (10/10)
    attendanceList.push({
        studentId: stu[0], courseId: crs1, attendanceDate: aDate,
        status: "Present", markedByFacultyId: fac1, remarks: "On time",
        createdAt: aDate
    });

    // Diya Kapoor: 100% Present (10/10)
    attendanceList.push({
        studentId: stu[1], courseId: crs1, attendanceDate: aDate,
        status: "Present", markedByFacultyId: fac1, remarks: "On time",
        createdAt: aDate
    });

    // Rohan Gupta: Defaulter! (< 75% - Present only on index 3, 6, 9 -> 3/10 = 30%)
    attendanceList.push({
        studentId: stu[2], courseId: crs1, attendanceDate: aDate,
        status: (idx === 3 || idx === 6 || idx === 9) ? "Present" : "Absent",
        markedByFacultyId: fac1,
        remarks: (idx === 3 || idx === 6 || idx === 9) ? "Present" : "Unexcused absence",
        createdAt: aDate
    });

    // Priya Menon: 80% Present (8/10, absent on idx 2 and 8)
    attendanceList.push({
        studentId: stu[5], courseId: crs1, attendanceDate: aDate,
        status: (idx === 2 || idx === 8) ? "Absent" : "Present",
        markedByFacultyId: fac1,
        remarks: (idx === 2 || idx === 8) ? "Medical absence" : "Present",
        createdAt: aDate
    });

    // Kabir Deshmukh: 90% Present (9/10)
    attendanceList.push({
        studentId: stu[6], courseId: crs1, attendanceDate: aDate,
        status: (idx === 5) ? "Late" : "Present", // Late counts as present
        markedByFacultyId: fac1,
        remarks: (idx === 5) ? "Arrived 10 mins late" : "Present",
        createdAt: aDate
    });

    // Tanvi Chopra: 90% Present (9/10)
    attendanceList.push({
        studentId: stu[9], courseId: crs1, attendanceDate: aDate,
        status: (idx === 7) ? "Absent" : "Present",
        markedByFacultyId: fac1,
        remarks: "Present",
        createdAt: aDate
    });

    // Ishaan Malhotra: Defaulter! (< 75% - Present on 4/10 = 40%)
    attendanceList.push({
        studentId: stu[10], courseId: crs1, attendanceDate: aDate,
        status: (idx % 3 === 0) ? "Present" : "Absent",
        markedByFacultyId: fac1,
        remarks: "Irregular attendance",
        createdAt: aDate
    });

    // Meera Bose: 90% Present
    attendanceList.push({
        studentId: stu[11], courseId: crs1, attendanceDate: aDate,
        status: "Present", markedByFacultyId: fac1, remarks: "Present",
        createdAt: aDate
    });
});

db.Attendance.insertMany(attendanceList);
print(`Seeded Attendance: ${attendanceList.length} session records`);

print("==================================================================");
print("Sample Database population finished successfully!");
print("==================================================================");
