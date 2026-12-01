const http = require('http');
const connectDB = require('../config/db');
const seedData = require('./seedDatabase');
const { app } = require('../server');

const request = (port, method, path, body = null, token = null) =>
  new Promise((resolve, reject) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const req = http.request({ hostname: '127.0.0.1', port, path, method, headers }, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });

async function run() {
  await connectDB();
  await seedData(true);

  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const port = server.address().port;

  try {
    // 1. Login as Admin, Faculty, Student
    const adminLogin = await request(port, 'POST', '/api/auth/login', {
      identifier: 'admin',
      password: 'admin123'
    });
    if (adminLogin.status !== 200 || !adminLogin.body.token) {
      throw new Error('Admin login failed: ' + JSON.stringify(adminLogin));
    }
    const adminToken = adminLogin.body.token;
    console.log('Admin login OK:', adminLogin.body.user.username);

    const facLogin = await request(port, 'POST', '/api/auth/login', {
      identifier: 'dr_sharma',
      password: 'faculty123'
    });
    if (facLogin.status !== 200) throw new Error('Faculty login failed');
    console.log('Faculty login OK:', facLogin.body.user.username);

    const stuLogin = await request(port, 'POST', '/api/auth/login', {
      identifier: 'aarav_sharma',
      password: 'student123'
    });
    if (stuLogin.status !== 200) throw new Error('Student login failed');
    console.log('Student login OK:', stuLogin.body.user.username);

    // 2. Dashboard KPIs & Charts
    const dash = await request(port, 'GET', '/api/analytics/dashboard', null, adminToken);
    if (dash.status !== 200) throw new Error('Dashboard failed: ' + JSON.stringify(dash));
    console.log('Dashboard KPIs:', JSON.stringify(dash.body.kpis));

    // 3. Test all 10 reports
    const reportKeys = [
      'students-by-department',
      'attendance-defaulters',
      'top-10-students',
      'course-average-marks',
      'semester-pass-percentage',
      'failed-students',
      'faculty-assigned-courses',
      'course-enrollment-count',
      'department-student-count',
      'overall-student-performance'
    ];
    for (const key of reportKeys) {
      const rep = await request(port, 'GET', `/api/analytics/reports/${key}`, null, adminToken);
      if (rep.status !== 200 || !Array.isArray(rep.body.data)) {
        throw new Error(`Report ${key} failed: ${JSON.stringify(rep)}`);
      }
      console.log(`Report [${key}] OK -> ${rep.body.data.length} rows`);
    }

    // 4. Test Student Overview for Aarav
    const stuOverview = await request(
      port,
      'GET',
      `/api/students/${stuLogin.body.user.profileRef}/overview`,
      null,
      stuLogin.body.token
    );
    if (stuOverview.status !== 200) throw new Error('Student overview failed');
    console.log('Student Overview SGPA:', stuOverview.body.academicSummary.sgpa, 'Attendance:', stuOverview.body.overallAttendance + '%');

    console.log('ALL BACKEND API CHECKS PASSED!');
  } catch (err) {
    console.error('Verification error:', err);
    process.exitCode = 1;
  } finally {
    server.close();
    const mongoose = require('mongoose');
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
