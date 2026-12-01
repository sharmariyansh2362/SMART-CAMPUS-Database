const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const Department = require('../models/Department');
const Semester = require('../models/Semester');
const User = require('../models/User');
const Faculty = require('../models/Faculty');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Attendance = require('../models/Attendance');
const Examination = require('../models/Examination');
const Marks = require('../models/Marks');

const oid = (hex) => new mongoose.Types.ObjectId(hex);

async function seedData(forceReset = false) {
  const existingDepts = await Department.countDocuments();
  if (!forceReset && existingDepts > 0) {
    console.log('SmartCampusDB already contains data. Skipping automatic seed.');
    return { seeded: false };
  }

  console.log('Seeding SmartCampusDB with Capstone sample dataset...');

  await Promise.all([
    Marks.deleteMany({}),
    Examination.deleteMany({}),
    Attendance.deleteMany({}),
    Enrollment.deleteMany({}),
    Course.deleteMany({}),
    Student.deleteMany({}),
    Faculty.deleteMany({}),
    User.deleteMany({}),
    Semester.deleteMany({}),
    Department.deleteMany({})
  ]);

  const deptCSE = oid('65a000000000000000000101');
  const deptECE = oid('65a000000000000000000102');
  const deptME = oid('65a000000000000000000103');
  const deptIT = oid('65a000000000000000000104');

  const sem1 = oid('65a000000000000000000201');
  const sem3 = oid('65a000000000000000000202');
  const sem5 = oid('65a000000000000000000203');

  const facIds = [
    oid('65a000000000000000000301'),
    oid('65a000000000000000000302'),
    oid('65a000000000000000000303'),
    oid('65a000000000000000000304'),
    oid('65a000000000000000000305'),
    oid('65a000000000000000000306')
  ];

  const crsIds = [
    oid('65a000000000000000000401'),
    oid('65a000000000000000000402'),
    oid('65a000000000000000000403'),
    oid('65a000000000000000000404'),
    oid('65a000000000000000000405'),
    oid('65a000000000000000000406'),
    oid('65a000000000000000000407'),
    oid('65a000000000000000000408')
  ];

  const stuIds = Array.from({ length: 20 }, (_, idx) => {
    const hex = (idx + 1).toString(16).padStart(2, '0');
    return oid(`65a0000000000000000005${hex}`);
  });

  const adminUserId = oid('65a000000000000000000601');
  const facUserIds = [
    oid('65a000000000000000000602'),
    oid('65a000000000000000000604')
  ];
  const stuUserIds = [
    oid('65a000000000000000000603'),
    oid('65a000000000000000000605'),
    oid('65a000000000000000000606')
  ];

  await Department.insertMany([
    {
      _id: deptCSE,
      departmentCode: 'CSE',
      departmentName: 'Computer Science and Engineering',
      hodName: 'Dr. Anand Sharma',
      establishedYear: 2002,
      contactEmail: 'hod.cse@smartcampus.edu'
    },
    {
      _id: deptECE,
      departmentCode: 'ECE',
      departmentName: 'Electronics and Communication Engineering',
      hodName: 'Dr. Rajesh Verma',
      establishedYear: 2004,
      contactEmail: 'hod.ece@smartcampus.edu'
    },
    {
      _id: deptME,
      departmentCode: 'ME',
      departmentName: 'Mechanical Engineering',
      hodName: 'Prof. Suresh Reddy',
      establishedYear: 2005,
      contactEmail: 'hod.me@smartcampus.edu'
    },
    {
      _id: deptIT,
      departmentCode: 'IT',
      departmentName: 'Information Technology',
      hodName: 'Dr. Meera Nair',
      establishedYear: 2008,
      contactEmail: 'hod.it@smartcampus.edu'
    }
  ]);

  await Semester.insertMany([
    {
      _id: sem1,
      semesterName: 'Semester 1 (Fall 2024)',
      semesterNumber: 1,
      academicYear: '2024-2025',
      isActive: false,
      startDate: new Date('2024-08-01'),
      endDate: new Date('2024-12-15')
    },
    {
      _id: sem3,
      semesterName: 'Semester 3 (Fall 2024)',
      semesterNumber: 3,
      academicYear: '2024-2025',
      isActive: true,
      startDate: new Date('2024-08-01'),
      endDate: new Date('2024-12-15')
    },
    {
      _id: sem5,
      semesterName: 'Semester 5 (Fall 2024)',
      semesterNumber: 5,
      academicYear: '2024-2025',
      isActive: true,
      startDate: new Date('2024-08-01'),
      endDate: new Date('2024-12-15')
    }
  ]);

  const adminPass = await bcrypt.hash('admin123', 10);
  const facultyPass = await bcrypt.hash('faculty123', 10);
  const studentPass = await bcrypt.hash('student123', 10);

  await User.insertMany([
    {
      _id: adminUserId,
      username: 'admin',
      email: 'admin@smartcampus.edu',
      passwordHash: adminPass,
      role: 'Admin',
      status: 'Active'
    },
    {
      _id: facUserIds[0],
      username: 'dr_sharma',
      email: 'asharma@smartcampus.edu',
      passwordHash: facultyPass,
      role: 'Faculty',
      status: 'Active',
      profileRef: facIds[0]
    },
    {
      _id: facUserIds[1],
      username: 'prof_patel',
      email: 'npatel@smartcampus.edu',
      passwordHash: facultyPass,
      role: 'Faculty',
      status: 'Active',
      profileRef: facIds[1]
    },
    {
      _id: stuUserIds[0],
      username: 'aarav_sharma',
      email: 'aarav.s@student.edu',
      passwordHash: studentPass,
      role: 'Student',
      status: 'Active',
      profileRef: stuIds[0]
    },
    {
      _id: stuUserIds[1],
      username: 'diya_kapoor',
      email: 'diya.k@student.edu',
      passwordHash: studentPass,
      role: 'Student',
      status: 'Active',
      profileRef: stuIds[1]
    },
    {
      _id: stuUserIds[2],
      username: 'rohan_gupta',
      email: 'rohan.g@student.edu',
      passwordHash: studentPass,
      role: 'Student',
      status: 'Active',
      profileRef: stuIds[2]
    }
  ]);

  await Faculty.insertMany([
    {
      _id: facIds[0],
      userId: facUserIds[0],
      facultyCode: 'FAC101',
      firstName: 'Anand',
      lastName: 'Sharma',
      email: 'asharma@smartcampus.edu',
      phone: '+91 9876543210',
      departmentId: deptCSE,
      designation: 'Professor',
      specialization: ['Database Systems', 'Big Data', 'Distributed Computing'],
      joiningDate: new Date('2016-07-15'),
      experienceYears: 16
    },
    {
      _id: facIds[1],
      userId: facUserIds[1],
      facultyCode: 'FAC102',
      firstName: 'Neeta',
      lastName: 'Patel',
      email: 'npatel@smartcampus.edu',
      phone: '+91 9876543211',
      departmentId: deptCSE,
      designation: 'Associate Professor',
      specialization: ['Computer Networks', 'Cyber Security', 'IoT'],
      joiningDate: new Date('2018-08-01'),
      experienceYears: 12
    },
    {
      _id: facIds[2],
      facultyCode: 'FAC103',
      firstName: 'Rajesh',
      lastName: 'Verma',
      email: 'rverma@smartcampus.edu',
      phone: '+91 9876543212',
      departmentId: deptECE,
      designation: 'Professor',
      specialization: ['Digital Signal Processing', 'VLSI Design', 'Embedded Systems'],
      joiningDate: new Date('2015-01-10'),
      experienceYears: 18
    },
    {
      _id: facIds[3],
      facultyCode: 'FAC104',
      firstName: 'Suresh',
      lastName: 'Reddy',
      email: 'sreddy@smartcampus.edu',
      phone: '+91 9876543213',
      departmentId: deptME,
      designation: 'Associate Professor',
      specialization: ['Thermodynamics', 'Computational Fluid Dynamics', 'CAD/CAM'],
      joiningDate: new Date('2017-09-20'),
      experienceYears: 14
    },
    {
      _id: facIds[4],
      facultyCode: 'FAC105',
      firstName: 'Meera',
      lastName: 'Nair',
      email: 'mnair@smartcampus.edu',
      phone: '+91 9876543214',
      departmentId: deptIT,
      designation: 'Assistant Professor',
      specialization: ['Cloud Architecture', 'DevOps', 'Microservices'],
      joiningDate: new Date('2020-03-15'),
      experienceYears: 8
    },
    {
      _id: facIds[5],
      facultyCode: 'FAC106',
      firstName: 'Amit',
      lastName: 'Saxena',
      email: 'asaxena@smartcampus.edu',
      phone: '+91 9876543215',
      departmentId: deptCSE,
      designation: 'Assistant Professor',
      specialization: ['Automata Theory', 'Compiler Design', 'Algorithms'],
      joiningDate: new Date('2021-06-10'),
      experienceYears: 7
    }
  ]);

  await Course.insertMany([
    {
      _id: crsIds[0],
      courseCode: 'CS501',
      courseName: 'Database Management Systems',
      credits: 4,
      departmentId: deptCSE,
      facultyId: facIds[0],
      semesterNumber: 5,
      syllabusModules: ['ER & Relational Modeling', 'Advanced SQL & Views', 'Normalization', 'Transactions', 'NoSQL & MongoDB'],
      description: 'Relational database theory, MongoDB document architecture, indexing, and aggregation.'
    },
    {
      _id: crsIds[1],
      courseCode: 'CS502',
      courseName: 'Computer Networks',
      credits: 4,
      departmentId: deptCSE,
      facultyId: facIds[1],
      semesterNumber: 5,
      syllabusModules: ['OSI & TCP/IP', 'Subnetting', 'Routing Protocols', 'Transport Layer', 'Network Security'],
      description: 'Network architectures, protocol stacks, packet switching, and socket communications.'
    },
    {
      _id: crsIds[2],
      courseCode: 'CS503',
      courseName: 'Theory of Computation',
      credits: 3,
      departmentId: deptCSE,
      facultyId: facIds[5],
      semesterNumber: 5,
      syllabusModules: ['Finite Automata', 'Regular Expressions', 'Context-Free Grammars', 'Turing Machines', 'Decidability'],
      description: 'Theoretical models of computation, formal languages, and complexity classes.'
    },
    {
      _id: crsIds[3],
      courseCode: 'CS504',
      courseName: 'Web Technologies & Modern Frameworks',
      credits: 3,
      departmentId: deptCSE,
      facultyId: facIds[0],
      semesterNumber: 5,
      syllabusModules: ['ES6+ JavaScript', 'React.js Architecture', 'REST APIs', 'JWT Auth', 'Cloud Deployment'],
      description: 'Full-stack web application design, state management, and RESTful API integration.'
    },
    {
      _id: crsIds[4],
      courseCode: 'EC501',
      courseName: 'Digital Signal Processing',
      credits: 4,
      departmentId: deptECE,
      facultyId: facIds[2],
      semesterNumber: 5,
      syllabusModules: ['Discrete Signals', 'Z-Transform', 'FFT', 'IIR & FIR Filters', 'DSP Processors'],
      description: 'Mathematical transforms, digital filter design, and signal processing.'
    },
    {
      _id: crsIds[5],
      courseCode: 'ME501',
      courseName: 'Thermodynamics & Heat Transfer',
      credits: 4,
      departmentId: deptME,
      facultyId: facIds[3],
      semesterNumber: 5,
      syllabusModules: ['Laws of Thermodynamics', 'Power Cycles', 'Conduction', 'Convection', 'Radiation'],
      description: 'Energy conservation, heat engines, refrigeration, and heat transfer.'
    },
    {
      _id: crsIds[6],
      courseCode: 'IT501',
      courseName: 'Cloud Computing & DevOps',
      credits: 3,
      departmentId: deptIT,
      facultyId: facIds[4],
      semesterNumber: 5,
      syllabusModules: ['IaaS/PaaS/SaaS', 'Docker', 'Kubernetes', 'CI/CD Pipelines', 'Terraform'],
      description: 'Enterprise cloud native development, containers, and DevOps pipelines.'
    },
    {
      _id: crsIds[7],
      courseCode: 'CS301',
      courseName: 'Data Structures & Algorithms',
      credits: 4,
      departmentId: deptCSE,
      facultyId: facIds[1],
      semesterNumber: 3,
      syllabusModules: ['Arrays & Lists', 'Trees & BST', 'Graphs', 'Dynamic Programming', 'Sorting'],
      description: 'Foundational data structures, asymptotic complexity, and algorithm design.'
    }
  ]);

  const studentsData = [
    { _id: stuIds[0], userId: stuUserIds[0], studentRoll: 'STU2022001', firstName: 'Aarav', lastName: 'Sharma', email: 'aarav.s@student.edu', phone: '+91 9123456780', departmentId: deptCSE, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Male', dateOfBirth: new Date('2004-03-12'), address: { street: 'B-42 Sector 62', city: 'Noida', state: 'Uttar Pradesh', pincode: '201309' }, guardian: { guardianName: 'Rakesh Sharma', relation: 'Father', phone: '+91 9811122233' } },
    { _id: stuIds[1], userId: stuUserIds[1], studentRoll: 'STU2022002', firstName: 'Diya', lastName: 'Kapoor', email: 'diya.k@student.edu', phone: '+91 9123456781', departmentId: deptCSE, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Female', dateOfBirth: new Date('2004-07-25'), address: { street: 'Flat 104, Green Valley', city: 'Bangalore', state: 'Karnataka', pincode: '560001' }, guardian: { guardianName: 'Sunil Kapoor', relation: 'Father', phone: '+91 9822233344' } },
    { _id: stuIds[2], userId: stuUserIds[2], studentRoll: 'STU2022003', firstName: 'Rohan', lastName: 'Gupta', email: 'rohan.g@student.edu', phone: '+91 9123456782', departmentId: deptCSE, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Male', dateOfBirth: new Date('2003-11-18'), address: { street: 'House 56, Malviya Nagar', city: 'Jaipur', state: 'Rajasthan', pincode: '302017' }, guardian: { guardianName: 'Mahesh Gupta', relation: 'Father', phone: '+91 9833344455' } },
    { _id: stuIds[3], studentRoll: 'STU2022004', firstName: 'Ananya', lastName: 'Sen', email: 'ananya.s@student.edu', phone: '+91 9123456783', departmentId: deptECE, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Female', dateOfBirth: new Date('2004-05-30'), address: { street: '78 Lakeview Road', city: 'Kolkata', state: 'West Bengal', pincode: '700091' }, guardian: { guardianName: 'Debashis Sen', relation: 'Father', phone: '+91 9844455566' } },
    { _id: stuIds[4], studentRoll: 'STU2022005', firstName: 'Vikram', lastName: 'Singh', email: 'vikram.s@student.edu', phone: '+91 9123456784', departmentId: deptME, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Male', dateOfBirth: new Date('2003-09-09'), address: { street: '12 Civil Lines', city: 'Kanpur', state: 'Uttar Pradesh', pincode: '208001' }, guardian: { guardianName: 'Balwant Singh', relation: 'Father', phone: '+91 9855566677' } },
    { _id: stuIds[5], studentRoll: 'STU2022006', firstName: 'Priya', lastName: 'Menon', email: 'priya.m@student.edu', phone: '+91 9123456785', departmentId: deptCSE, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Female', dateOfBirth: new Date('2004-02-14'), address: { street: 'Marine Drive Apt 202', city: 'Kochi', state: 'Kerala', pincode: '682011' }, guardian: { guardianName: 'Gopal Menon', relation: 'Father', phone: '+91 9866677788' } },
    { _id: stuIds[6], studentRoll: 'STU2022007', firstName: 'Kabir', lastName: 'Deshmukh', email: 'kabir.d@student.edu', phone: '+91 9123456786', departmentId: deptCSE, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Male', dateOfBirth: new Date('2004-06-21'), address: { street: 'FC Road, Shivajinagar', city: 'Pune', state: 'Maharashtra', pincode: '411005' }, guardian: { guardianName: 'Sanjay Deshmukh', relation: 'Father', phone: '+91 9877788899' } },
    { _id: stuIds[7], studentRoll: 'STU2022008', firstName: 'Sneha', lastName: 'Rao', email: 'sneha.r@student.edu', phone: '+91 9123456787', departmentId: deptIT, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Female', dateOfBirth: new Date('2004-10-05'), address: { street: 'Banjara Hills Rd 10', city: 'Hyderabad', state: 'Telangana', pincode: '500034' }, guardian: { guardianName: 'K. V. Rao', relation: 'Father', phone: '+91 9888899900' } },
    { _id: stuIds[8], studentRoll: 'STU2022009', firstName: 'Aditya', lastName: 'Joshi', email: 'aditya.j@student.edu', phone: '+91 9123456788', departmentId: deptECE, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Male', dateOfBirth: new Date('2003-12-01'), address: { street: 'Drive-In Road', city: 'Ahmedabad', state: 'Gujarat', pincode: '380054' }, guardian: { guardianName: 'Prakash Joshi', relation: 'Father', phone: '+91 9899900011' } },
    { _id: stuIds[9], studentRoll: 'STU2022010', firstName: 'Tanvi', lastName: 'Chopra', email: 'tanvi.c@student.edu', phone: '+91 9123456789', departmentId: deptCSE, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Female', dateOfBirth: new Date('2004-08-16'), address: { street: 'Sector 17-C', city: 'Chandigarh', state: 'Punjab', pincode: '160017' }, guardian: { guardianName: 'Harish Chopra', relation: 'Father', phone: '+91 9800011122' } },
    { _id: stuIds[10], studentRoll: 'STU2022011', firstName: 'Ishaan', lastName: 'Malhotra', email: 'ishaan.m@student.edu', phone: '+91 9123456790', departmentId: deptCSE, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Male', dateOfBirth: new Date('2004-04-18'), address: { street: 'GK-1 M Block', city: 'New Delhi', state: 'Delhi', pincode: '110048' }, guardian: { guardianName: 'Rajiv Malhotra', relation: 'Father', phone: '+91 9811133355' } },
    { _id: stuIds[11], studentRoll: 'STU2022012', firstName: 'Meera', lastName: 'Bose', email: 'meera.b@student.edu', phone: '+91 9123456791', departmentId: deptCSE, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Female', dateOfBirth: new Date('2004-09-10'), address: { street: 'Gariahat Road', city: 'Kolkata', state: 'West Bengal', pincode: '700019' }, guardian: { guardianName: 'Subir Bose', relation: 'Father', phone: '+91 9822244466' } },
    { _id: stuIds[12], studentRoll: 'STU2022013', firstName: 'Aryan', lastName: 'Tiwari', email: 'aryan.t@student.edu', phone: '+91 9123456792', departmentId: deptME, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Male', dateOfBirth: new Date('2003-08-04'), address: { street: 'Aliganj Sector D', city: 'Lucknow', state: 'Uttar Pradesh', pincode: '226024' }, guardian: { guardianName: 'Narendra Tiwari', relation: 'Father', phone: '+91 9833355577' } },
    { _id: stuIds[13], studentRoll: 'STU2022014', firstName: 'Riya', lastName: 'Bhardwaj', email: 'riya.b@student.edu', phone: '+91 9123456793', departmentId: deptIT, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Female', dateOfBirth: new Date('2004-11-22'), address: { street: 'Indiranagar 100ft Road', city: 'Bangalore', state: 'Karnataka', pincode: '560038' }, guardian: { guardianName: 'Vinod Bhardwaj', relation: 'Father', phone: '+91 9844466688' } },
    { _id: stuIds[14], studentRoll: 'STU2022015', firstName: 'Karan', lastName: 'Bhatia', email: 'karan.b@student.edu', phone: '+91 9123456794', departmentId: deptECE, currentSemesterId: sem5, enrollmentYear: 2022, gender: 'Male', dateOfBirth: new Date('2004-01-19'), address: { street: 'Lajpat Nagar IV', city: 'New Delhi', state: 'Delhi', pincode: '110024' }, guardian: { guardianName: 'Ashok Bhatia', relation: 'Father', phone: '+91 9855577799' } },
    { _id: stuIds[15], studentRoll: 'STU2023016', firstName: 'Sanya', lastName: 'Mirza', email: 'sanya.m@student.edu', phone: '+91 9123456795', departmentId: deptCSE, currentSemesterId: sem3, enrollmentYear: 2023, gender: 'Female', dateOfBirth: new Date('2005-06-15'), address: { street: 'Jubilee Hills', city: 'Hyderabad', state: 'Telangana', pincode: '500033' }, guardian: { guardianName: 'Imran Mirza', relation: 'Father', phone: '+91 9866688800' } },
    { _id: stuIds[16], studentRoll: 'STU2023017', firstName: 'Kunal', lastName: 'Mehta', email: 'kunal.m@student.edu', phone: '+91 9123456796', departmentId: deptCSE, currentSemesterId: sem3, enrollmentYear: 2023, gender: 'Male', dateOfBirth: new Date('2005-03-29'), address: { street: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050' }, guardian: { guardianName: 'Nitin Mehta', relation: 'Father', phone: '+91 9877799911' } },
    { _id: stuIds[17], studentRoll: 'STU2024018', firstName: 'Pooja', lastName: 'Hegde', email: 'pooja.h@student.edu', phone: '+91 9123456797', departmentId: deptECE, currentSemesterId: sem1, enrollmentYear: 2024, gender: 'Female', dateOfBirth: new Date('2006-05-11'), address: { street: 'Malleshwaram', city: 'Bangalore', state: 'Karnataka', pincode: '560003' }, guardian: { guardianName: 'Manjunath Hegde', relation: 'Father', phone: '+91 9888800022' } },
    { _id: stuIds[18], studentRoll: 'STU2024019', firstName: 'Varun', lastName: 'Dhawan', email: 'varun.d@student.edu', phone: '+91 9123456798', departmentId: deptME, currentSemesterId: sem1, enrollmentYear: 2024, gender: 'Male', dateOfBirth: new Date('2006-08-20'), address: { street: 'Civil Lines', city: 'Nagpur', state: 'Maharashtra', pincode: '440001' }, guardian: { guardianName: 'David Dhawan', relation: 'Father', phone: '+91 9899911133' } },
    { _id: stuIds[19], studentRoll: 'STU2024020', firstName: 'Neha', lastName: 'Kakkar', email: 'neha.k@student.edu', phone: '+91 9123456799', departmentId: deptIT, currentSemesterId: sem1, enrollmentYear: 2024, gender: 'Female', dateOfBirth: new Date('2006-10-14'), address: { street: 'Rishikesh Road', city: 'Dehradun', state: 'Uttarakhand', pincode: '248001' }, guardian: { guardianName: 'Jaideep Kakkar', relation: 'Father', phone: '+91 9800022244' } }
  ];
  await Student.insertMany(studentsData);

  const enrollments = [];
  const cseSem5 = [0, 1, 2, 5, 6, 9, 10, 11];
  cseSem5.forEach((sIdx) => {
    [0, 1, 2, 3].forEach((cIdx) => {
      enrollments.push({ studentId: stuIds[sIdx], courseId: crsIds[cIdx], semesterId: sem5, status: 'Enrolled' });
    });
  });
  [3, 8, 14].forEach((sIdx) => enrollments.push({ studentId: stuIds[sIdx], courseId: crsIds[4], semesterId: sem5, status: 'Enrolled' }));
  [4, 12].forEach((sIdx) => enrollments.push({ studentId: stuIds[sIdx], courseId: crsIds[5], semesterId: sem5, status: 'Enrolled' }));
  [7, 13].forEach((sIdx) => enrollments.push({ studentId: stuIds[sIdx], courseId: crsIds[6], semesterId: sem5, status: 'Enrolled' }));
  [15, 16].forEach((sIdx) => enrollments.push({ studentId: stuIds[sIdx], courseId: crsIds[7], semesterId: sem3, status: 'Enrolled' }));
  await Enrollment.insertMany(enrollments);

  const examIds = [
    oid('65a000000000000000000701'),
    oid('65a000000000000000000702'),
    oid('65a000000000000000000703'),
    oid('65a000000000000000000704'),
    oid('65a000000000000000000705')
  ];

  await Examination.insertMany([
    { _id: examIds[0], examName: 'Mid-Term Examination: Database Systems', examType: 'Mid-Term', courseId: crsIds[0], semesterId: sem5, examDate: new Date('2024-10-10'), maxInternalMarks: 40, maxExternalMarks: 60, totalMaxMarks: 100 },
    { _id: examIds[1], examName: 'Mid-Term Examination: Computer Networks', examType: 'Mid-Term', courseId: crsIds[1], semesterId: sem5, examDate: new Date('2024-10-12'), maxInternalMarks: 40, maxExternalMarks: 60, totalMaxMarks: 100 },
    { _id: examIds[2], examName: 'Mid-Term Examination: Web Technologies', examType: 'Mid-Term', courseId: crsIds[3], semesterId: sem5, examDate: new Date('2024-10-14'), maxInternalMarks: 40, maxExternalMarks: 60, totalMaxMarks: 100 },
    { _id: examIds[3], examName: 'Mid-Term Examination: Digital Signal Processing', examType: 'Mid-Term', courseId: crsIds[4], semesterId: sem5, examDate: new Date('2024-10-15'), maxInternalMarks: 40, maxExternalMarks: 60, totalMaxMarks: 100 },
    { _id: examIds[4], examName: 'Mid-Term Examination: Data Structures', examType: 'Mid-Term', courseId: crsIds[7], semesterId: sem3, examDate: new Date('2024-10-16'), maxInternalMarks: 40, maxExternalMarks: 60, totalMaxMarks: 100 }
  ]);

  const rawMarks = [
    { examId: examIds[0], studentId: stuIds[0], courseId: crsIds[0], internalMarks: 37, externalMarks: 55, comments: 'Exceptional mastery of MongoDB aggregation' },
    { examId: examIds[1], studentId: stuIds[0], courseId: crsIds[1], internalMarks: 36, externalMarks: 52, comments: 'Strong protocol analysis' },
    { examId: examIds[2], studentId: stuIds[0], courseId: crsIds[3], internalMarks: 38, externalMarks: 52, comments: 'Excellent full-stack project' },

    { examId: examIds[0], studentId: stuIds[1], courseId: crsIds[0], internalMarks: 39, externalMarks: 57, comments: 'Highest score in database theory' },
    { examId: examIds[1], studentId: stuIds[1], courseId: crsIds[1], internalMarks: 38, externalMarks: 54, comments: 'Flawless subnetting' },
    { examId: examIds[2], studentId: stuIds[1], courseId: crsIds[3], internalMarks: 39, externalMarks: 56, comments: 'Outstanding architecture' },

    { examId: examIds[0], studentId: stuIds[2], courseId: crsIds[0], internalMarks: 14, externalMarks: 18, comments: 'External marks below passing threshold (<21)' },
    { examId: examIds[1], studentId: stuIds[2], courseId: crsIds[1], internalMarks: 18, externalMarks: 20, comments: 'Failed in packet routing' },
    { examId: examIds[2], studentId: stuIds[2], courseId: crsIds[3], internalMarks: 20, externalMarks: 22, comments: 'Marginal pass in web technologies' },

    { examId: examIds[0], studentId: stuIds[5], courseId: crsIds[0], internalMarks: 31, externalMarks: 45, comments: 'Consistent answers' },
    { examId: examIds[1], studentId: stuIds[5], courseId: crsIds[1], internalMarks: 30, externalMarks: 44, comments: 'Good clarity' },

    { examId: examIds[0], studentId: stuIds[6], courseId: crsIds[0], internalMarks: 34, externalMarks: 48, comments: 'Strong database design' },
    { examId: examIds[2], studentId: stuIds[6], courseId: crsIds[3], internalMarks: 33, externalMarks: 48, comments: 'Clean UI components' },

    { examId: examIds[0], studentId: stuIds[9], courseId: crsIds[0], internalMarks: 36, externalMarks: 50, comments: 'High marks across sections' },
    { examId: examIds[1], studentId: stuIds[9], courseId: crsIds[1], internalMarks: 35, externalMarks: 49, comments: 'Solid analytical responses' },

    { examId: examIds[0], studentId: stuIds[10], courseId: crsIds[0], internalMarks: 19, externalMarks: 19, comments: 'Needs remedial assistance' },
    { examId: examIds[0], studentId: stuIds[11], courseId: crsIds[0], internalMarks: 33, externalMarks: 50, comments: 'Very good SQL & MongoDB skills' },

    { examId: examIds[3], studentId: stuIds[3], courseId: crsIds[4], internalMarks: 36, externalMarks: 53, comments: 'Top score in filter design' },
    { examId: examIds[3], studentId: stuIds[8], courseId: crsIds[4], internalMarks: 28, externalMarks: 40, comments: 'Good FFT derivations' },

    { examId: examIds[4], studentId: stuIds[15], courseId: crsIds[7], internalMarks: 35, externalMarks: 51, comments: 'Great graph algorithm implementation' },
    { examId: examIds[4], studentId: stuIds[16], courseId: crsIds[7], internalMarks: 29, externalMarks: 42, comments: 'Good tree traversals' }
  ];

  // Use Marks.create in sequence or compute via helper so all grades are populated
  const computedMarks = rawMarks.map((m) => ({
    ...m,
    ...Marks.computeGradeDetails({ internalMarks: m.internalMarks, externalMarks: m.externalMarks })
  }));
  await Marks.insertMany(computedMarks);

  const dates = [
    '2024-11-04', '2024-11-05', '2024-11-06', '2024-11-07', '2024-11-08',
    '2024-11-11', '2024-11-12', '2024-11-13', '2024-11-14', '2024-11-15'
  ];

  const attendanceRecords = [];
  dates.forEach((dStr, idx) => {
    const aDate = new Date(dStr);
    attendanceRecords.push({ studentId: stuIds[0], courseId: crsIds[0], attendanceDate: aDate, status: 'Present', markedByFacultyId: facIds[0], remarks: 'On time' });
    attendanceRecords.push({ studentId: stuIds[1], courseId: crsIds[0], attendanceDate: aDate, status: 'Present', markedByFacultyId: facIds[0], remarks: 'On time' });
    attendanceRecords.push({ studentId: stuIds[2], courseId: crsIds[0], attendanceDate: aDate, status: idx === 3 || idx === 6 || idx === 9 ? 'Present' : 'Absent', markedByFacultyId: facIds[0], remarks: idx === 3 || idx === 6 || idx === 9 ? 'Present' : 'Unexcused absence' });
    attendanceRecords.push({ studentId: stuIds[5], courseId: crsIds[0], attendanceDate: aDate, status: idx === 2 || idx === 8 ? 'Absent' : 'Present', markedByFacultyId: facIds[0], remarks: idx === 2 || idx === 8 ? 'Medical leave' : 'Present' });
    attendanceRecords.push({ studentId: stuIds[6], courseId: crsIds[0], attendanceDate: aDate, status: idx === 5 ? 'Late' : 'Present', markedByFacultyId: facIds[0], remarks: idx === 5 ? 'Arrived 10m late' : 'Present' });
    attendanceRecords.push({ studentId: stuIds[9], courseId: crsIds[0], attendanceDate: aDate, status: idx === 7 ? 'Absent' : 'Present', markedByFacultyId: facIds[0], remarks: 'Present' });
    attendanceRecords.push({ studentId: stuIds[10], courseId: crsIds[0], attendanceDate: aDate, status: idx % 3 === 0 ? 'Present' : 'Absent', markedByFacultyId: facIds[0], remarks: 'Irregular attendance' });
    attendanceRecords.push({ studentId: stuIds[11], courseId: crsIds[0], attendanceDate: aDate, status: 'Present', markedByFacultyId: facIds[0], remarks: 'Present' });
    // Also seed CS502 attendance for Aarav, Diya, Rohan
    attendanceRecords.push({ studentId: stuIds[0], courseId: crsIds[1], attendanceDate: aDate, status: idx === 4 ? 'Absent' : 'Present', markedByFacultyId: facIds[1], remarks: 'Present' });
    attendanceRecords.push({ studentId: stuIds[1], courseId: crsIds[1], attendanceDate: aDate, status: 'Present', markedByFacultyId: facIds[1], remarks: 'Present' });
    attendanceRecords.push({ studentId: stuIds[2], courseId: crsIds[1], attendanceDate: aDate, status: idx % 2 === 0 ? 'Present' : 'Absent', markedByFacultyId: facIds[1], remarks: 'Low attendance' });
  });

  await Attendance.insertMany(attendanceRecords);

  console.log('SmartCampusDB successfully seeded across all 10 collections!');
  return { seeded: true };
}

if (require.main === module) {
  const connectDB = require('../config/db');
  connectDB()
    .then(() => seedData(true))
    .then(() => {
      console.log('Seed script finished.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = seedData;
