# Smart Campus – Academic and Student Performance Management System

A complete full-stack web application built on **MongoDB (`SmartCampusDB`)**, **Node.js + Express.js**, and **React.js + Tailwind CSS + Chart.js**, designed for a B.Tech DBMS Capstone Project.

---

## Architecture & Tech Stack

- **Database**: MongoDB (`SmartCampusDB`) with 10 collections (`Departments`, `Semesters`, `Users`, `Faculty`, `Students`, `Courses`, `Enrollments`, `Attendance`, `Examinations`, `Marks`), strict Mongoose/MongoDB schemas, compound unique indexes, and native Aggregation Pipelines.
- **Backend**: Node.js + Express.js REST API (`backend/`) with JWT authentication, bcrypt password hashing, role-based access control (`Admin`, `Faculty`, `Student`), automatic grade calculation, and 10 live MongoDB aggregation endpoints.
- **Frontend**: React 18 + Vite + Tailwind CSS + Chart.js (`frontend/`) with role-based dashboards, interactive charts, search/filter/sort/pagination, CRUD modals, toast notifications, and PDF/CSV report export (`jspdf` + `jspdf-autotable`).

---

## Project Structure

```text
DBMACapstone/
├── backend/
│   ├── config/db.js               # MongoDB connection
│   ├── middleware/auth.js         # JWT & Role-Based Access Control (Admin, Faculty, Student)
│   ├── models/                    # 10 Mongoose Models matching SmartCampusDB collections
│   ├── routes/                    # Auth, Students, Faculty, Courses, Depts, Semesters, Attendance, Exams/Marks, Analytics
│   ├── scripts/
│   │   ├── seedDatabase.js        # Deterministic sample data seeder (auto-runs if DB is empty)
│   │   └── verifyApi.js           # Automated API & Aggregation verification script
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/client.js          # Axios client with JWT interceptor
│   │   ├── context/               # AuthContext & ToastContext
│   │   ├── components/            # Layout (Sidebar), Modal
│   │   ├── pages/                 # Login, Dashboard, Students, Faculty, Academics, Attendance, ExamsMarks, Reports, StudentPortal
│   │   └── utils/exportPdf.js     # PDF & CSV report generator
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Quick Start & Installation

### Prerequisites
- **Node.js** v18+ (`node -v`)
- **MongoDB Community Server** running on `mongodb://127.0.0.1:27017`

### 1. Start MongoDB
Ensure the MongoDB service is running (or start `mongod` manually):
```powershell
# Example if starting mongod manually:
mongod --dbpath "C:\data\db" --port 27017
```

### 2. Start Backend API (`http://localhost:5000`)
```bash
cd backend
npm install
npm run seed    # Optional: server.js also auto-seeds SmartCampusDB if empty
npm run dev     # Or: npm start
```

### 3. Start Frontend App (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Demo Login Credentials

| Role | Username | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `admin@smartcampus.edu` | `admin123` | Full CRUD (Students, Faculty, Courses, Depts, Semesters), Attendance, Marks, All 10 Reports |
| **Faculty** | `dr_sharma` | `asharma@smartcampus.edu` | `faculty123` | Assigned courses, enrolled students, mark/update attendance, enter marks, view reports |
| **Student** | `aarav_sharma` | `aarav.s@student.edu` | `student123` | Personal portal, enrolled courses, attendance %, marks, semester SGPA, PDF transcript |

---

## Verification

- **Verify Backend API & All 10 MongoDB Aggregation Pipelines**:
  ```bash
  cd backend
  node scripts/verifyApi.js
  ```
- **Verify Frontend Production Build**:
  ```bash
  cd frontend
  npm run build
  ```
