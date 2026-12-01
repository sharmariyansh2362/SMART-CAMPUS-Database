import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Edit2, Trash2, Eye, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

const emptyForm = {
  studentRoll: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  departmentId: '',
  currentSemesterId: '',
  enrollmentYear: new Date().getFullYear(),
  gender: 'Male',
  address: { street: '', city: '', state: '', pincode: '' },
  guardian: { guardianName: '', relation: 'Father', phone: '' },
  createAccount: true
};

const StudentsPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'Admin';

  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [semFilter, setSemFilter] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [overviewModal, setOverviewModal] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [stuRes, deptRes, semRes] = await Promise.all([
        api.get('/students', { params: { search, departmentId: deptFilter, semesterId: semFilter, limit: 200 } }),
        api.get('/departments'),
        api.get('/semesters')
      ]);
      setStudents(stuRes.data.students || []);
      setDepartments(deptRes.data || []);
      setSemesters(semRes.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load students', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [deptFilter, semFilter]);

  const filteredAndSorted = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = students.filter((s) => {
      if (!q) return true;
      return (
        s.studentRoll.toLowerCase().includes(q) ||
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q)
      );
    });
    return list.sort((a, b) =>
      sortAsc ? a.studentRoll.localeCompare(b.studentRoll) : b.studentRoll.localeCompare(a.studentRoll)
    );
  }, [students, search, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const paginated = filteredAndSorted.slice((page - 1) * pageSize, page * pageSize);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      departmentId: departments[0]?._id || '',
      currentSemesterId: semesters.find((s) => s.isActive)?._id || semesters[0]?._id || ''
    });
    setModalOpen(true);
  };

  const openEdit = (stu) => {
    setEditingId(stu._id);
    setForm({
      studentRoll: stu.studentRoll,
      firstName: stu.firstName,
      lastName: stu.lastName,
      email: stu.email,
      phone: stu.phone || '',
      departmentId: stu.departmentId?._id || stu.departmentId,
      currentSemesterId: stu.currentSemesterId?._id || stu.currentSemesterId,
      enrollmentYear: stu.enrollmentYear,
      gender: stu.gender,
      address: stu.address || { street: '', city: '', state: '', pincode: '' },
      guardian: stu.guardian || { guardianName: '', relation: 'Father', phone: '' },
      createAccount: false
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.studentRoll || !form.firstName || !form.lastName || !form.email || !form.departmentId || !form.currentSemesterId) {
      showToast('Please fill all required student fields', 'error');
      return;
    }
    try {
      if (editingId) {
        await api.put(`/students/${editingId}`, form);
        showToast('Student record updated', 'success');
      } else {
        await api.post('/students', form);
        showToast('New student created successfully', 'success');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete student ${name} and all linked attendance/marks records?`)) return;
    try {
      await api.delete(`/students/${id}`);
      showToast('Student deleted', 'success');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const viewOverview = async (stuId) => {
    try {
      const { data } = await api.get(`/students/${stuId}/overview`);
      setOverviewModal(data);
    } catch (err) {
      showToast('Could not load student academic overview', 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[230px] flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by Roll No, Name, or Email..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:border-blue-600 outline-none"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => {
              setDeptFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.departmentCode} - {d.departmentName}
              </option>
            ))}
          </select>

          <select
            value={semFilter}
            onChange={(e) => {
              setSemFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
          >
            <option value="">All Semesters</option>
            {semesters.map((s) => (
              <option key={s._id} value={s._id}>
                {s.semesterName}
              </option>
            ))}
          </select>
        </div>

        {isAdmin && (
          <button
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Student</span>
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
                <th className="py-3.5 px-4">
                  <button onClick={() => setSortAsc(!sortAsc)} className="inline-flex items-center gap-1 hover:text-blue-700">
                    <span>Roll No</span>
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </th>
                <th className="py-3.5 px-4">Student Name</th>
                <th className="py-3.5 px-4">Contact</th>
                <th className="py-3.5 px-4">Department</th>
                <th className="py-3.5 px-4">Semester</th>
                <th className="py-3.5 px-4">Batch</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">Loading students...</td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-400">No matching students found.</td>
                </tr>
              ) : (
                paginated.map((s) => (
                  <tr key={s._id} className="hover:bg-blue-50/30 transition">
                    <td className="py-3 px-4 font-bold text-campus-900">{s.studentRoll}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{s.firstName} {s.lastName}</div>
                      <div className="text-xs text-slate-500">{s.address?.city || 'Campus Resident'}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-700">{s.email}</div>
                      <div className="text-xs text-slate-400">{s.phone}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 font-semibold text-xs border border-blue-200">
                        {s.departmentId?.departmentCode}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 text-xs font-medium">{s.currentSemesterId?.semesterName}</td>
                    <td className="py-3 px-4 text-slate-600">{s.enrollmentYear}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => viewOverview(s._id)}
                          title="View Academic Overview"
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {isAdmin && (
                          <>
                            <button
                              onClick={() => openEdit(s)}
                              title="Edit Student"
                              className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50 transition"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(s._id, `${s.firstName} ${s.lastName}`)}
                              title="Delete Student"
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span>
            Showing {paginated.length} of {filteredAndSorted.length} students
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold">Page {page} of {totalPages}</span>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded-lg border border-slate-300 bg-white disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Student Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Update Student Record' : 'Register New Student'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Student Roll Number *</label>
              <input
                type="text"
                value={form.studentRoll}
                onChange={(e) => setForm({ ...form, studentRoll: e.target.value })}
                placeholder="STU2024025"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Enrollment Year *</label>
              <input
                type="number"
                value={form.enrollmentYear}
                onChange={(e) => setForm({ ...form, enrollmentYear: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">First Name *</label>
              <input
                type="text"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name *</label>
              <input
                type="text"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department *</label>
              <select
                value={form.departmentId}
                onChange={(e) => setForm({ ...form, departmentId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
              >
                <option value="">Select Dept</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>{d.departmentCode} - {d.departmentName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Current Semester *</label>
              <select
                value={form.currentSemesterId}
                onChange={(e) => setForm({ ...form, currentSemesterId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
              >
                <option value="">Select Semester</option>
                {semesters.map((s) => (
                  <option key={s._id} value={s._id}>{s.semesterName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City (Embedded Address)</label>
              <input
                type="text"
                value={form.address?.city || ''}
                onChange={(e) => setForm({ ...form, address: { ...form.address, city: e.target.value } })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Guardian Name (Embedded)</label>
              <input
                type="text"
                value={form.guardian?.guardianName || ''}
                onChange={(e) => setForm({ ...form, guardian: { ...form.guardian, guardianName: e.target.value } })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {!editingId && (
            <label className="flex items-center gap-2 text-xs text-slate-700 pt-1">
              <input
                type="checkbox"
                checked={form.createAccount}
                onChange={(e) => setForm({ ...form, createAccount: e.target.checked })}
                className="rounded"
              />
              <span>Auto-create Student login account (default password: <code>student123</code>)</span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
              {editingId ? 'Save Changes' : 'Create Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Academic Overview Modal */}
      <Modal
        isOpen={Boolean(overviewModal)}
        onClose={() => setOverviewModal(null)}
        title={overviewModal ? `Academic Profile: ${overviewModal.student.firstName} ${overviewModal.student.lastName}` : ''}
        maxWidth="max-w-3xl"
      >
        {overviewModal && (
          <div className="space-y-5 text-sm">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
                <div className="text-xs text-blue-600 font-medium">Roll Number</div>
                <div className="font-bold text-slate-900 mt-0.5">{overviewModal.student.studentRoll}</div>
              </div>
              <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-100">
                <div className="text-xs text-emerald-700 font-medium">Overall Attendance</div>
                <div className="font-bold text-slate-900 mt-0.5">{overviewModal.overallAttendance}%</div>
              </div>
              <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                <div className="text-xs text-indigo-700 font-medium">Calculated SGPA</div>
                <div className="font-bold text-slate-900 mt-0.5">{overviewModal.academicSummary.sgpa} / 10</div>
              </div>
              <div className="bg-amber-50 p-3 rounded-xl border border-amber-100">
                <div className="text-xs text-amber-700 font-medium">Backlogs</div>
                <div className="font-bold text-slate-900 mt-0.5">{overviewModal.academicSummary.backlogs}</div>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-slate-800 mb-2">Examination Results</h4>
              {overviewModal.marksRecords.length === 0 ? (
                <p className="text-xs text-slate-500">No marks recorded yet.</p>
              ) : (
                <table className="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-100 font-semibold text-slate-700">
                    <tr>
                      <th className="p-2 text-left">Course</th>
                      <th className="p-2 text-center">Internal</th>
                      <th className="p-2 text-center">External</th>
                      <th className="p-2 text-center">Total</th>
                      <th className="p-2 text-center">Grade</th>
                      <th className="p-2 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {overviewModal.marksRecords.map((m) => (
                      <tr key={m._id}>
                        <td className="p-2 font-medium">{m.courseId?.courseCode} - {m.courseId?.courseName}</td>
                        <td className="p-2 text-center">{m.internalMarks}</td>
                        <td className="p-2 text-center">{m.externalMarks}</td>
                        <td className="p-2 text-center font-bold">{m.totalMarks}</td>
                        <td className="p-2 text-center font-bold text-blue-700">{m.grade}</td>
                        <td className="p-2 text-center">
                          <span className={`px-2 py-0.5 rounded-full font-semibold ${m.status === 'Pass' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                            {m.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default StudentsPage;
