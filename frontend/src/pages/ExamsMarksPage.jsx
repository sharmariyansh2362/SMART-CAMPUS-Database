import React, { useEffect, useState } from 'react';
import { Plus, Award, Save, Trash2, Download } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import { exportTableToPDF } from '../utils/exportPdf';

const ExamsMarksPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const canEdit = user?.role === 'Admin' || user?.role === 'Faculty';

  const [exams, setExams] = useState([]);
  const [courses, setCourses] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [marksList, setMarksList] = useState([]);
  const [enrolledStudents, setEnrolledStudents] = useState([]);

  // Exam creation modal
  const [examModal, setExamModal] = useState(false);
  const [examForm, setExamForm] = useState({
    examName: '', examType: 'Mid-Term', courseId: '', semesterId: '', maxInternalMarks: 40, maxExternalMarks: 60
  });

  // Quick Marks Entry Form
  const [markEntry, setMarkEntry] = useState({ studentId: '', internalMarks: 30, externalMarks: 45, isAbsent: false, comments: '' });

  const loadInitial = async () => {
    try {
      const [examRes, crsRes, semRes] = await Promise.all([
        api.get('/academics/exams'),
        api.get('/courses', { params: user?.role === 'Faculty' ? { mine: 'true' } : {} }),
        api.get('/semesters')
      ]);
      setExams(examRes.data || []);
      setCourses(crsRes.data || []);
      setSemesters(semRes.data || []);
      if (examRes.data?.length > 0 && !selectedExam) {
        setSelectedExam(examRes.data[0]._id);
      }
    } catch {
      showToast('Failed to load examinations', 'error');
    }
  };

  const loadMarks = async () => {
    try {
      const params = user?.role === 'Student' ? {} : selectedExam ? { examId: selectedExam } : {};
      const { data } = await api.get('/academics/marks', { params });
      setMarksList(data || []);

      const currentExamObj = exams.find((e) => e._id === selectedExam);
      if (canEdit && currentExamObj?.courseId?._id) {
        const rosterRes = await api.get(`/courses/${currentExamObj.courseId._id}/students`);
        const students = rosterRes.data.map((r) => r.studentId);
        setEnrolledStudents(students);
        if (students.length > 0) {
          setMarkEntry((prev) => ({ ...prev, studentId: students[0]._id }));
        }
      }
    } catch {
      showToast('Failed to load marks', 'error');
    }
  };

  useEffect(() => {
    loadInitial();
  }, []);

  useEffect(() => {
    if (exams.length > 0 || user?.role === 'Student') {
      loadMarks();
    }
  }, [selectedExam, exams]);

  const handleCreateExam = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/academics/exams', examForm);
      showToast('Examination created', 'success');
      setExamModal(false);
      await loadInitial();
      setSelectedExam(res.data._id);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create exam', 'error');
    }
  };

  const handleUpsertMark = async (e) => {
    e.preventDefault();
    const examObj = exams.find((ex) => ex._id === selectedExam);
    if (!examObj || !markEntry.studentId) {
      showToast('Select an exam and student', 'error');
      return;
    }
    try {
      await api.post('/academics/marks/upsert', {
        examId: selectedExam,
        courseId: examObj.courseId._id,
        ...markEntry
      });
      showToast('Marks saved & Grade calculated automatically!', 'success');
      loadMarks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save marks', 'error');
    }
  };

  const handleDeleteExam = async (id) => {
    if (!window.confirm('Delete this examination and its recorded marks?')) return;
    try {
      await api.delete(`/academics/exams/${id}`);
      showToast('Examination deleted', 'success');
      setSelectedExam('');
      loadInitial();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const exportMarksPDF = () => {
    const cols = ['Roll No', 'Student', 'Course', 'Exam', 'Internal', 'External', 'Total', 'Grade', 'Status'];
    const rows = marksList.map((m) => [
      m.studentId?.studentRoll,
      `${m.studentId?.firstName} ${m.studentId?.lastName}`,
      m.courseId?.courseCode,
      m.examId?.examName,
      m.internalMarks,
      m.externalMarks,
      m.totalMarks,
      m.grade,
      m.status
    ]);
    exportTableToPDF('Examination Marks & Grade Sheet', cols, rows, 'Marks_Report.pdf');
    showToast('Marks PDF downloaded', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {user?.role !== 'Student' && (
            <div className="min-w-[260px] flex-1 max-w-md">
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Select Examination</label>
              <select
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
              >
                {exams.map((ex) => (
                  <option key={ex._id} value={ex._id}>
                    {ex.courseId?.courseCode} — {ex.examName} ({ex.examType})
                  </option>
                ))}
              </select>
            </div>
          )}
          {user?.role === 'Student' && (
            <div>
              <h3 className="text-lg font-bold text-slate-900">My Examination Marks & Grades</h3>
              <p className="text-xs text-slate-500">Live grade and status evaluations across all registered courses</p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={exportMarksPDF}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-campus-900 hover:bg-blue-800 text-white text-xs font-semibold"
          >
            <Download className="w-4 h-4" />
            <span>Export Marks PDF</span>
          </button>
          {canEdit && (
            <button
              onClick={() => {
                setExamForm({
                  examName: '', examType: 'Mid-Term',
                  courseId: courses[0]?._id || '',
                  semesterId: semesters.find((s) => s.isActive)?._id || semesters[0]?._id || '',
                  maxInternalMarks: 40, maxExternalMarks: 60
                });
                setExamModal(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Create Exam</span>
            </button>
          )}
          {user?.role === 'Admin' && selectedExam && (
            <button
              onClick={() => handleDeleteExam(selectedExam)}
              className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50"
              title="Delete Selected Exam"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Marks Entry Card for Admin / Faculty */}
      {canEdit && selectedExam && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <Award className="w-5 h-5 text-blue-600" />
            <h4 className="font-bold text-slate-900">Enter / Update Student Marks</h4>
            <span className="text-xs text-slate-500">(Total, Grade & Pass/Fail status auto-calculated; min 21 external required to pass)</span>
          </div>

          <form onSubmit={handleUpsertMark} className="grid grid-cols-1 sm:grid-cols-6 gap-3 items-end">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Student</label>
              <select
                value={markEntry.studentId}
                onChange={(e) => setMarkEntry({ ...markEntry, studentId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
              >
                {enrolledStudents.map((s) => (
                  <option key={s._id} value={s._id}>{s.studentRoll} - {s.firstName} {s.lastName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Internal (/40)</label>
              <input
                type="number" min="0" max="40" step="0.5"
                value={markEntry.internalMarks}
                onChange={(e) => setMarkEntry({ ...markEntry, internalMarks: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">External (/60)</label>
              <input
                type="number" min="0" max="60" step="0.5"
                value={markEntry.externalMarks}
                onChange={(e) => setMarkEntry({ ...markEntry, externalMarks: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Comments</label>
              <input
                type="text"
                placeholder="Evaluator remarks"
                value={markEntry.comments}
                onChange={(e) => setMarkEntry({ ...markEntry, comments: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
            >
              <Save className="w-4 h-4" />
              <span>Save Marks</span>
            </button>
          </form>
        </div>
      )}

      {/* Marks Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
              <tr>
                <th className="py-3 px-4">Roll No</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Course & Exam</th>
                <th className="py-3 px-4 text-center">Internal</th>
                <th className="py-3 px-4 text-center">External</th>
                <th className="py-3 px-4 text-center">Total (/100)</th>
                <th className="py-3 px-4 text-center">Grade</th>
                <th className="py-3 px-4 text-center">Points</th>
                <th className="py-3 px-4 text-center">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {marksList.length === 0 ? (
                <tr><td colSpan={9} className="py-8 text-center text-slate-400">No marks recorded for this selection.</td></tr>
              ) : (
                marksList.map((m) => (
                  <tr key={m._id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-bold text-campus-900">{m.studentId?.studentRoll}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{m.studentId?.firstName} {m.studentId?.lastName}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-xs text-slate-800">{m.courseId?.courseCode} - {m.courseId?.courseName}</div>
                      <div className="text-[11px] text-slate-500">{m.examId?.examName}</div>
                    </td>
                    <td className="py-3 px-4 text-center">{m.internalMarks}</td>
                    <td className="py-3 px-4 text-center">{m.externalMarks}</td>
                    <td className="py-3 px-4 text-center font-extrabold text-slate-900">{m.totalMarks}</td>
                    <td className="py-3 px-4 text-center font-bold text-blue-700">{m.grade}</td>
                    <td className="py-3 px-4 text-center">{m.gradePoint}</td>
                    <td className="py-3 px-4 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        m.status === 'Pass' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Exam Modal */}
      <Modal isOpen={examModal} onClose={() => setExamModal(false)} title="Schedule New Examination">
        <form onSubmit={handleCreateExam} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Exam Name *</label>
            <input type="text" required placeholder="e.g. End-Term Theory Examination" value={examForm.examName} onChange={(e) => setExamForm({ ...examForm, examName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Exam Type</label>
              <select value={examForm.examType} onChange={(e) => setExamForm({ ...examForm, examType: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option value="Mid-Term">Mid-Term</option>
                <option value="Final">Final</option>
                <option value="Internal">Internal</option>
                <option value="Practical">Practical</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course</label>
              <select required value={examForm.courseId} onChange={(e) => setExamForm({ ...examForm, courseId: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                {courses.map((c) => <option key={c._id} value={c._id}>{c.courseCode} - {c.courseName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Semester</label>
              <select required value={examForm.semesterId} onChange={(e) => setExamForm({ ...examForm, semesterId: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                {semesters.map((s) => <option key={s._id} value={s._id}>{s.semesterName}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Max Int</label>
                <input type="number" value={examForm.maxInternalMarks} onChange={(e) => setExamForm({ ...examForm, maxInternalMarks: Number(e.target.value) })} className="w-full px-2 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Max Ext</label>
                <input type="number" value={examForm.maxExternalMarks} onChange={(e) => setExamForm({ ...examForm, maxExternalMarks: Number(e.target.value) })} className="w-full px-2 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setExamModal(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Create Exam</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ExamsMarksPage;
