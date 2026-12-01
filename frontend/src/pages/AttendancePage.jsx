import React, { useEffect, useState } from 'react';
import { CalendarCheck, AlertTriangle, Download, Save, FileSpreadsheet } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { exportTableToPDF, exportTableToCSV } from '../utils/exportPdf';

const AttendancePage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canMark = user?.role === 'Admin' || user?.role === 'Faculty';

  const [tab, setTab] = useState(canMark ? 'mark' : 'summary');
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [attendanceDate, setAttendanceDate] = useState('2024-11-15');
  const [roster, setRoster] = useState([]);
  const [statuses, setStatuses] = useState({});
  const [saving, setSaving] = useState(false);

  const [summary, setSummary] = useState([]);
  const [defaultersOnly, setDefaultersOnly] = useState(false);

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const { data } = await api.get('/courses', { params: user?.role === 'Faculty' ? { mine: 'true' } : {} });
        setCourses(data || []);
        if (data?.length > 0) setSelectedCourse(data[0]._id);
      } catch {
        showToast('Failed to load courses', 'error');
      }
    };
    loadCourses();
  }, []);

  const loadRosterAndLogs = async () => {
    if (!selectedCourse) return;
    try {
      const [enrollRes, logRes] = await Promise.all([
        api.get(`/courses/${selectedCourse}/students`),
        api.get('/attendance', { params: { courseId: selectedCourse, date: attendanceDate } })
      ]);
      const students = enrollRes.data.map((e) => e.studentId);
      setRoster(students);

      const logMap = {};
      logRes.data.forEach((l) => {
        if (l.studentId?._id) logMap[l.studentId._id] = l.status;
      });

      const initStatuses = {};
      students.forEach((s) => {
        initStatuses[s._id] = logMap[s._id] || 'Present';
      });
      setStatuses(initStatuses);
    } catch {
      showToast('Failed to load course roster', 'error');
    }
  };

  const loadSummary = async () => {
    try {
      const params = {
        ...(selectedCourse && tab === 'summary' ? {} : {}),
        ...(defaultersOnly ? { defaultersOnly: 'true' } : {})
      };
      const { data } = await api.get('/attendance/summary', { params });
      if (user?.role === 'Student' && user?.profileRef) {
        setSummary(data.filter((d) => String(d.studentId) === String(user.profileRef)));
      } else {
        setSummary(data);
      }
    } catch {
      showToast('Failed to load attendance summary', 'error');
    }
  };

  useEffect(() => {
    if (canMark && tab === 'mark' && selectedCourse) {
      loadRosterAndLogs();
    }
  }, [selectedCourse, attendanceDate, tab]);

  useEffect(() => {
    if (tab === 'summary') {
      loadSummary();
    }
  }, [tab, defaultersOnly]);

  const handleSaveAttendance = async () => {
    if (!selectedCourse || roster.length === 0) return;
    setSaving(true);
    try {
      const entries = roster.map((s) => ({
        studentId: s._id,
        status: statuses[s._id] || 'Present'
      }));
      await api.post('/attendance/bulk', {
        courseId: selectedCourse,
        attendanceDate,
        entries
      });
      showToast(`Attendance saved for ${entries.length} students on ${attendanceDate}`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save attendance', 'error');
    } finally {
      setSaving(false);
    }
  };

  const exportAttendancePDF = () => {
    const cols = ['Roll No', 'Student Name', 'Dept', 'Course', 'Held', 'Attended', 'Percentage', 'Status'];
    const rows = summary.map((r) => [
      r.studentRoll,
      r.studentName,
      r.departmentCode,
      `${r.courseCode} - ${r.courseName}`,
      r.totalSessionsHeld,
      r.sessionsAttended,
      `${r.attendancePercentage}%`,
      r.isDefaulter ? 'DEFAULTER (<75%)' : 'ELIGIBLE'
    ]);
    exportTableToPDF('Student Attendance & Eligibility Report', cols, rows, 'Attendance_Report.pdf');
    showToast('Attendance PDF downloaded', 'success');
  };

  const exportAttendanceCSV = () => {
    const cols = ['Roll No', 'Student Name', 'Email', 'Department', 'Course Code', 'Total Classes', 'Attended', 'Attendance %', 'Eligibility'];
    const rows = summary.map((r) => [
      r.studentRoll, r.studentName, r.email, r.departmentCode, r.courseCode,
      r.totalSessionsHeld, r.sessionsAttended, r.attendancePercentage, r.isDefaulter ? 'Defaulter' : 'Eligible'
    ]);
    exportTableToCSV(cols, rows, 'Attendance_Report.csv');
    showToast('Attendance CSV downloaded', 'success');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs">
          {canMark && (
            <button
              onClick={() => setTab('mark')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                tab === 'mark' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Mark Daily Attendance</span>
            </button>
          )}
          <button
            onClick={() => setTab('summary')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
              tab === 'summary' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Attendance % & Defaulters (&lt;75%)</span>
          </button>
        </div>

        {tab === 'summary' && (
          <div className="flex items-center gap-2">
            <button
              onClick={exportAttendanceCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={exportAttendancePDF}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-campus-900 hover:bg-blue-800 text-white text-xs font-semibold"
            >
              <Download className="w-4 h-4" />
              <span>Download PDF</span>
            </button>
          </div>
        )}
      </div>

      {/* MARK ATTENDANCE TAB */}
      {tab === 'mark' && canMark && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[240px]">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select Course</label>
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
              >
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>{c.courseCode} - {c.courseName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Lecture Date</label>
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
              />
            </div>
            <button
              onClick={handleSaveAttendance}
              disabled={saving || roster.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Attendance'}</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                <tr>
                  <th className="py-3 px-4">Roll No</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Department</th>
                  <th className="py-3 px-4 text-center">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {roster.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-400">No students enrolled in this course.</td>
                  </tr>
                ) : (
                  roster.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-campus-900">{s.studentRoll}</td>
                      <td className="py-3 px-4 font-medium text-slate-800">{s.firstName} {s.lastName}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{s.departmentId?.departmentCode}</td>
                      <td className="py-3 px-4">
                        <div className="flex justify-center gap-2">
                          {['Present', 'Absent', 'Late', 'Excused'].map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setStatuses({ ...statuses, [s._id]: st })}
                              className={`px-3 py-1 rounded-lg text-xs font-semibold border transition ${
                                statuses[s._id] === st
                                  ? st === 'Present'
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : st === 'Absent'
                                    ? 'bg-rose-600 text-white border-rose-600'
                                    : st === 'Late'
                                    ? 'bg-amber-500 text-white border-amber-500'
                                    : 'bg-blue-600 text-white border-blue-600'
                                  : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUMMARY & DEFAULTERS TAB */}
      {tab === 'summary' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
            <div>
              <h4 className="font-bold text-slate-800">Automated Attendance Percentage Summary</h4>
              <p className="text-xs text-slate-500">Students falling below 75% are automatically flagged as Defaulters</p>
            </div>
            {user?.role !== 'Student' && (
              <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-rose-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={defaultersOnly}
                  onChange={(e) => setDefaultersOnly(e.target.checked)}
                />
                <span>Show Defaulters Only (&lt; 75%)</span>
              </label>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                <tr>
                  <th className="py-3 px-4">Roll No</th>
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4 text-center">Held</th>
                  <th className="py-3 px-4 text-center">Attended</th>
                  <th className="py-3 px-4 text-center">Attendance %</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {summary.length === 0 ? (
                  <tr><td colSpan={7} className="py-8 text-center text-slate-400">No attendance records available.</td></tr>
                ) : (
                  summary.map((row, idx) => (
                    <tr key={`${row.studentId}-${row.courseId}-${idx}`} className={row.isDefaulter ? 'bg-rose-50/40' : ''}>
                      <td className="py-3 px-4 font-bold text-campus-900">{row.studentRoll}</td>
                      <td className="py-3 px-4 font-medium text-slate-800">{row.studentName}</td>
                      <td className="py-3 px-4 text-xs font-semibold text-slate-700">{row.courseCode} - {row.courseName}</td>
                      <td className="py-3 px-4 text-center">{row.totalSessionsHeld}</td>
                      <td className="py-3 px-4 text-center">{row.sessionsAttended}</td>
                      <td className="py-3 px-4 text-center font-bold">{row.attendancePercentage}%</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          row.isDefaulter ? 'bg-rose-100 text-rose-800 border border-rose-200' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                        }`}>
                          {row.isDefaulter ? 'Defaulter (<75%)' : 'Eligible'}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendancePage;
