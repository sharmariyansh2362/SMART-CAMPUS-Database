import React, { useEffect, useState } from 'react';
import { BarChart3, Download, FileSpreadsheet, Play } from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import { exportTableToPDF, exportTableToCSV } from '../utils/exportPdf';

const REPORT_DEFINITIONS = [
  { key: 'students-by-department', label: '1. Students by Department' },
  { key: 'attendance-defaulters', label: '2. Attendance Below 75% (Defaulters)' },
  { key: 'top-10-students', label: '3. Top 10 Students (Marks & CGPA)' },
  { key: 'course-average-marks', label: '4. Average Marks per Course' },
  { key: 'semester-pass-percentage', label: '5. Semester-Wise Pass Percentage' },
  { key: 'failed-students', label: '6. Students Who Failed Any Subject' },
  { key: 'faculty-assigned-courses', label: '7. Faculty-Wise Assigned Courses' },
  { key: 'course-enrollment-count', label: '8. Course-Wise Enrollment Count' },
  { key: 'department-student-count', label: '9. Department-Wise Student Count' },
  { key: 'overall-student-performance', label: '10. Student Overall SGPA & Standing' }
];

const ReportsPage = () => {
  const { showToast } = useToast();
  const [selectedKey, setSelectedKey] = useState('overall-student-performance');
  const [deptCode, setDeptCode] = useState('CSE');
  const [departments, setDepartments] = useState([]);
  const [report, setReport] = useState({ title: '', data: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/departments').then((res) => setDepartments(res.data || [])).catch(() => {});
  }, []);

  const runReport = async (key = selectedKey, dept = deptCode) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/analytics/reports/${key}`, {
        params: { departmentCode: dept }
      });
      setReport(data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to execute aggregation query', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runReport(selectedKey, deptCode);
  }, [selectedKey, deptCode]);

  const columns = report.data.length > 0 ? Object.keys(report.data[0]) : [];

  const handleExportPDF = () => {
    if (!report.data.length) return;
    const headers = columns.map((c) => c.replace(/([A-Z])/g, ' $1').toUpperCase());
    const rows = report.data.map((row) => columns.map((col) => row[col] ?? '-'));
    exportTableToPDF(report.title, headers, rows, `${selectedKey}_report.pdf`);
    showToast('PDF report downloaded!', 'success');
  };

  const handleExportCSV = () => {
    if (!report.data.length) return;
    const headers = columns.map((c) => c.replace(/([A-Z])/g, ' $1').toUpperCase());
    const rows = report.data.map((row) => columns.map((col) => row[col] ?? ''));
    exportTableToCSV(headers, rows, `${selectedKey}_report.csv`);
    showToast('CSV report downloaded!', 'success');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Selector Panel */}
      <div className="lg:col-span-4 space-y-3">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <div className="flex items-center gap-2 mb-3">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-900">10 Capstone MongoDB Pipelines</h3>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Each report executes a live MongoDB Aggregation Pipeline ($lookup, $group, $match, $project) against SmartCampusDB.
          </p>

          <div className="space-y-1.5">
            {REPORT_DEFINITIONS.map((r) => (
              <button
                key={r.key}
                onClick={() => setSelectedKey(r.key)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                  selectedKey === r.key
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-800'
                }`}
              >
                <span>{r.label}</span>
                <Play className="w-3.5 h-3.5 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Result Viewer */}
      <div className="lg:col-span-8 space-y-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h4 className="text-lg font-bold text-slate-900">{report.title || 'Loading Report...'}</h4>
              <p className="text-xs text-slate-500">
                {report.data.length} record{report.data.length === 1 ? '' : 's'} returned from MongoDB Aggregation Engine
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedKey === 'students-by-department' && (
                <select
                  value={deptCode}
                  onChange={(e) => setDeptCode(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
                >
                  <option value="ALL">All Departments</option>
                  {departments.map((d) => (
                    <option key={d._id} value={d.departmentCode}>{d.departmentCode}</option>
                  ))}
                </select>
              )}

              <button
                onClick={handleExportCSV}
                disabled={report.data.length === 0}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 disabled:opacity-40"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                <span>CSV</span>
              </button>
              <button
                onClick={handleExportPDF}
                disabled={report.data.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-campus-900 hover:bg-blue-800 text-white text-xs font-semibold disabled:opacity-40"
              >
                <Download className="w-4 h-4" />
                <span>Export PDF</span>
              </button>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            {loading ? (
              <div className="py-12 text-center text-sm text-slate-400">Executing aggregation pipeline...</div>
            ) : report.data.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">No records matched this pipeline.</div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase font-bold">
                    {columns.map((col) => (
                      <th key={col} className="py-2.5 px-3 whitespace-nowrap">
                        {col.replace(/([A-Z])/g, ' $1')}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {report.data.map((row, idx) => (
                    <tr key={idx} className="hover:bg-blue-50/30">
                      {columns.map((col) => (
                        <td key={col} className="py-2.5 px-3 text-slate-800 whitespace-nowrap">
                          {typeof row[col] === 'object' && row[col] !== null
                            ? JSON.stringify(row[col])
                            : String(row[col] ?? '-')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
