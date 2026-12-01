import React, { useEffect, useState } from 'react';
import { GraduationCap, CalendarCheck, Award, BookOpen, Download } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { exportTableToPDF } from '../utils/exportPdf';

const StudentPortalPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      if (!user?.profileRef) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get(`/students/${user.profileRef}/overview`);
        setOverview(data);
      } catch {
        showToast('Failed to load your academic profile', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [user]);

  if (loading) return <div className="p-10 text-center text-slate-500">Loading your academic portal...</div>;
  if (!overview) return <div className="p-10 text-center text-slate-500">No linked student profile found for this account.</div>;

  const { student, enrollments, attendanceSummary, overallAttendance, marksRecords, academicSummary } = overview;

  const downloadTranscript = () => {
    const cols = ['Course Code', 'Course Name', 'Credits', 'Internal', 'External', 'Total', 'Grade', 'Points', 'Status'];
    const rows = marksRecords.map((m) => [
      m.courseId?.courseCode,
      m.courseId?.courseName,
      m.courseId?.credits,
      m.internalMarks,
      m.externalMarks,
      m.totalMarks,
      m.grade,
      m.gradePoint,
      m.status
    ]);
    exportTableToPDF(
      `Academic Transcript: ${student.firstName} ${student.lastName} (${student.studentRoll}) - SGPA: ${academicSummary.sgpa}`,
      cols,
      rows,
      `${student.studentRoll}_Transcript.pdf`
    );
    showToast('Transcript PDF downloaded', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Personal Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-campus-900 text-white flex items-center justify-center shadow-md">
            <GraduationCap className="w-8 h-8" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-slate-900">{student.firstName} {student.lastName}</h3>
              <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">{student.studentRoll}</span>
            </div>
            <p className="text-sm text-slate-600 mt-0.5">
              {student.departmentId?.departmentName} • {student.currentSemesterId?.semesterName}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {student.email} • {student.phone} • {student.address?.city}, {student.address?.state}
            </p>
          </div>
        </div>

        <button
          onClick={downloadTranscript}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-campus-900 hover:bg-blue-800 text-white text-sm font-semibold shadow-sm"
        >
          <Download className="w-4 h-4" />
          <span>Download Grade Transcript (PDF)</span>
        </button>
      </div>

      {/* Metrics Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Overall Attendance</div>
          <div className={`text-2xl font-extrabold mt-1 ${overallAttendance < 75 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {overallAttendance}%
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">{overallAttendance < 75 ? 'Below 75% warning' : 'Eligible standing'}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Current SGPA</div>
          <div className="text-2xl font-extrabold text-blue-700 mt-1">{academicSummary.sgpa} / 10</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{academicSummary.standing}</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Average Score</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{academicSummary.avgMarks}%</div>
          <div className="text-[11px] text-slate-400 mt-0.5">{academicSummary.evaluatedPapers} subjects evaluated</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-xs text-slate-500 font-medium">Active Backlogs</div>
          <div className={`text-2xl font-extrabold mt-1 ${academicSummary.backlogs > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {academicSummary.backlogs}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">Enrolled in {enrollments.length} courses</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Enrolled Courses */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <h4 className="font-bold text-slate-900">Enrolled Courses</h4>
          </div>
          <div className="space-y-2.5">
            {enrollments.map((e) => (
              <div key={e._id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-slate-900">{e.courseId?.courseCode} — {e.courseId?.courseName}</div>
                  <div className="text-xs text-slate-500">
                    Instructor: {e.courseId?.facultyId ? `${e.courseId.facultyId.firstName} ${e.courseId.facultyId.lastName}` : 'TBD'} • {e.courseId?.credits} Credits
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">{e.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Course Attendance */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <CalendarCheck className="w-5 h-5 text-emerald-600" />
            <h4 className="font-bold text-slate-900">Subject-Wise Attendance</h4>
          </div>
          <div className="space-y-3">
            {attendanceSummary.length === 0 ? (
              <p className="text-xs text-slate-400">No attendance logs recorded yet.</p>
            ) : (
              attendanceSummary.map((a) => (
                <div key={a.courseId} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{a.courseCode} — {a.courseName}</span>
                    <span className={a.percentage < 75 ? 'text-rose-600' : 'text-emerald-700'}>
                      {a.attendedClasses}/{a.totalClasses} ({a.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${a.percentage < 75 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                      style={{ width: `${a.percentage}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Semester Marks Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-5 h-5 text-amber-600" />
          <h4 className="font-bold text-slate-900">Examination Marks & Semester Results</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
              <tr>
                <th className="py-2.5 px-3">Course</th>
                <th className="py-2.5 px-3">Examination</th>
                <th className="py-2.5 px-3 text-center">Internal</th>
                <th className="py-2.5 px-3 text-center">External</th>
                <th className="py-2.5 px-3 text-center">Total</th>
                <th className="py-2.5 px-3 text-center">Grade</th>
                <th className="py-2.5 px-3 text-center">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {marksRecords.map((m) => (
                <tr key={m._id}>
                  <td className="py-2.5 px-3 font-semibold">{m.courseId?.courseCode} - {m.courseId?.courseName}</td>
                  <td className="py-2.5 px-3 text-xs text-slate-600">{m.examId?.examName}</td>
                  <td className="py-2.5 px-3 text-center">{m.internalMarks}</td>
                  <td className="py-2.5 px-3 text-center">{m.externalMarks}</td>
                  <td className="py-2.5 px-3 text-center font-bold">{m.totalMarks}</td>
                  <td className="py-2.5 px-3 text-center font-bold text-blue-700">{m.grade}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${m.status === 'Pass' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                      {m.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default StudentPortalPage;
