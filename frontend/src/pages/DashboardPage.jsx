import React, { useEffect, useState } from 'react';
import {
  Users,
  UserCheck,
  BookOpen,
  Building2,
  Calendar,
  TrendingUp,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Bar, Line, Doughnut, Pie } from 'react-chartjs-2';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const DashboardPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [studentSnapshot, setStudentSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await api.get('/analytics/dashboard');
      setData(res.data);

      if (user?.role === 'Student' && user?.profileRef) {
        const sRes = await api.get(`/students/${user.profileRef}/overview`);
        setStudentSnapshot(sRes.data);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load dashboard metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3 text-blue-700 font-medium">
          <RefreshCw className="w-5 h-5 animate-spin" />
          <span>Aggregating real-time metrics from MongoDB...</span>
        </div>
      </div>
    );
  }

  const { kpis, charts } = data;

  const kpiCards = [
    { label: 'Total Students', value: kpis.totalStudents, icon: Users, color: 'bg-blue-600', sub: 'Enrolled across depts' },
    { label: 'Total Faculty', value: kpis.totalFaculty, icon: UserCheck, color: 'bg-indigo-600', sub: 'Active instructors' },
    { label: 'Total Courses', value: kpis.totalCourses, icon: BookOpen, color: 'bg-sky-600', sub: 'Curriculum catalog' },
    { label: 'Total Departments', value: kpis.totalDepartments, icon: Building2, color: 'bg-cyan-600', sub: 'Academic branches' },
    { label: 'Active Semesters', value: kpis.activeSemesters, icon: Calendar, color: 'bg-violet-600', sub: 'Ongoing terms' },
    { label: 'Avg Attendance', value: `${kpis.averageAttendance}%`, icon: TrendingUp, color: 'bg-emerald-600', sub: 'Campus-wide presence' },
    { label: 'Overall Pass Rate', value: `${kpis.overallPassPercentage}%`, icon: CheckCircle2, color: 'bg-amber-600', sub: 'Exam evaluations' }
  ];

  // Chart 1: Semester-wise Performance
  const semesterChartData = {
    labels: charts.semesterPerformance.map((s) => s.semesterName),
    datasets: [
      {
        label: 'Avg Marks (%)',
        data: charts.semesterPerformance.map((s) => s.avgMarks),
        borderColor: '#1d4ed8',
        backgroundColor: 'rgba(37, 99, 235, 0.15)',
        tension: 0.3,
        fill: true
      },
      {
        label: 'Pass Percentage (%)',
        data: charts.semesterPerformance.map((s) => s.passPercentage),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.15)',
        tension: 0.3
      }
    ]
  };

  // Chart 2: Course-wise Average Marks
  const courseChartData = {
    labels: charts.courseAvgMarks.map((c) => c.courseCode),
    datasets: [
      {
        label: 'Average Marks',
        data: charts.courseAvgMarks.map((c) => c.avgMarks),
        backgroundColor: '#2563eb',
        borderRadius: 6
      },
      {
        label: 'Highest Score',
        data: charts.courseAvgMarks.map((c) => c.highestMarks),
        backgroundColor: '#93c5fd',
        borderRadius: 6
      }
    ]
  };

  // Chart 3: Attendance Analysis
  const attendanceChartData = {
    labels: charts.attendanceBuckets.map((b) => b._id),
    datasets: [
      {
        data: charts.attendanceBuckets.map((b) => b.count),
        backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }
    ]
  };

  // Chart 4: Pass vs Fail Statistics
  const passFailChartData = {
    labels: ['Passed Evaluations', 'Failed / Absent'],
    datasets: [
      {
        data: [charts.passVsFail.passed, charts.passVsFail.failed],
        backgroundColor: ['#10b981', '#ef4444'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }
    ]
  };

  return (
    <div className="space-y-6">
      {/* Header Action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-slate-900">
            Institutional Performance Dashboard
          </h3>
          <p className="text-sm text-slate-500">
            Live MongoDB Aggregation KPIs & Real-Time Academic Analytics
          </p>
        </div>
        <button
          onClick={fetchDashboard}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-sm font-medium text-slate-700 shadow-xs transition"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh Live Stats</span>
        </button>
      </div>

      {/* Student Personal Snapshot if logged in as Student */}
      {user?.role === 'Student' && studentSnapshot && (
        <div className="bg-gradient-to-r from-campus-900 to-blue-700 rounded-2xl p-6 text-white shadow-lg grid sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <p className="text-xs uppercase tracking-wider text-blue-200 font-semibold">Student Snapshot</p>
            <h4 className="text-xl font-bold mt-1">
              {studentSnapshot.student.firstName} {studentSnapshot.student.lastName}
            </h4>
            <p className="text-sm text-blue-100">
              {studentSnapshot.student.studentRoll} • {studentSnapshot.student.departmentId?.departmentName}
            </p>
          </div>
          <div className="bg-white/10 rounded-xl p-3.5">
            <div className="text-xs text-blue-200">My Attendance</div>
            <div className="text-2xl font-bold mt-0.5">{studentSnapshot.overallAttendance}%</div>
          </div>
          <div className="bg-white/10 rounded-xl p-3.5">
            <div className="text-xs text-blue-200">My SGPA</div>
            <div className="text-2xl font-bold mt-0.5">{studentSnapshot.academicSummary.sgpa} / 10</div>
          </div>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs hover:shadow-md transition"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-9 h-9 rounded-xl ${card.color} flex items-center justify-center text-white shadow-xs`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
              </div>
              <div className="text-2xl font-extrabold text-slate-900">{card.value}</div>
              <div className="text-xs font-semibold text-slate-700 mt-0.5">{card.label}</div>
              <div className="text-[11px] text-slate-400 mt-0.5">{card.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h4 className="text-base font-bold text-slate-800 mb-1">Course-Wise Average Marks</h4>
          <p className="text-xs text-slate-500 mb-4">Aggregated from Marks collection via $group & $lookup</p>
          <div className="h-64">
            <Bar
              data={courseChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, max: 100 } }
              }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h4 className="text-base font-bold text-slate-800 mb-1">Semester-Wise Performance</h4>
          <p className="text-xs text-slate-500 mb-4">Average score and pass percentage per term</p>
          <div className="h-64">
            <Line
              data={semesterChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, max: 100 } }
              }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h4 className="text-base font-bold text-slate-800 mb-1">Attendance Analysis Breakdown</h4>
          <p className="text-xs text-slate-500 mb-4">Student distribution across attendance eligibility tiers</p>
          <div className="h-64 flex items-center justify-center">
            <Doughnut
              data={attendanceChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'right' } }
              }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <h4 className="text-base font-bold text-slate-800 mb-1">Pass vs Fail Statistics</h4>
          <p className="text-xs text-slate-500 mb-4">Overall examination paper outcome ratio</p>
          <div className="h-64 flex items-center justify-center">
            <Pie
              data={passFailChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'right' } }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
