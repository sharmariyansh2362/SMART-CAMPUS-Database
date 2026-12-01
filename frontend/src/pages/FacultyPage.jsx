import React, { useEffect, useState } from 'react';
import { Plus, Search, Edit2, Trash2, BookOpen } from 'lucide-react';
import api from '../api/client';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

const emptyFaculty = {
  facultyCode: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  departmentId: '',
  designation: 'Assistant Professor',
  specialization: '',
  experienceYears: 5,
  createAccount: true
};

const FacultyPage = () => {
  const { showToast } = useToast();
  const [facultyList, setFacultyList] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyFaculty);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [facRes, deptRes] = await Promise.all([
        api.get('/faculty', { params: { search, departmentId: deptFilter } }),
        api.get('/departments')
      ]);
      setFacultyList(facRes.data || []);
      setDepartments(deptRes.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load faculty', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [deptFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyFaculty, departmentId: departments[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (fac) => {
    setEditingId(fac._id);
    setForm({
      facultyCode: fac.facultyCode,
      firstName: fac.firstName,
      lastName: fac.lastName,
      email: fac.email,
      phone: fac.phone || '',
      departmentId: fac.departmentId?._id || fac.departmentId,
      designation: fac.designation,
      specialization: Array.isArray(fac.specialization) ? fac.specialization.join(', ') : '',
      experienceYears: fac.experienceYears || 1,
      createAccount: false
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.facultyCode || !form.firstName || !form.lastName || !form.email || !form.departmentId) {
      showToast('Please fill all required faculty fields', 'error');
      return;
    }
    try {
      if (editingId) {
        await api.put(`/faculty/${editingId}`, form);
        showToast('Faculty record updated', 'success');
      } else {
        await api.post('/faculty', form);
        showToast('Faculty member added', 'success');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Operation failed', 'error');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete faculty member ${name}?`)) return;
    try {
      await api.delete(`/faculty/${id}`);
      showToast('Faculty deleted', 'success');
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const visible = facultyList.filter((f) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      f.facultyCode.toLowerCase().includes(q) ||
      `${f.firstName} ${f.lastName}`.toLowerCase().includes(q) ||
      f.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          <div className="relative min-w-[230px] flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Faculty by Code, Name, Email..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:border-blue-600 outline-none"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600"
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>{d.departmentCode} - {d.departmentName}</option>
            ))}
          </select>
        </div>

        <button
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          <span>Add Faculty</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading ? (
          <div className="col-span-full py-12 text-center text-slate-400">Loading faculty directory...</div>
        ) : visible.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400">No faculty members match your filter.</div>
        ) : (
          visible.map((fac) => (
            <div key={fac._id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
                      {fac.facultyCode}
                    </span>
                    <h4 className="text-base font-bold text-slate-900 mt-2">
                      {fac.firstName} {fac.lastName}
                    </h4>
                    <p className="text-xs font-medium text-blue-700">{fac.designation}</p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEdit(fac)} className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(fac._id, `${fac.firstName} ${fac.lastName}`)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 space-y-1 text-xs text-slate-600">
                  <div><strong>Department:</strong> {fac.departmentId?.departmentName}</div>
                  <div><strong>Email:</strong> {fac.email}</div>
                  <div><strong>Experience:</strong> {fac.experienceYears} years</div>
                </div>

                {fac.specialization?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {fac.specialization.map((spec) => (
                      <span key={spec} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-[11px]">
                        {spec}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                  <span>Assigned Courses ({fac.assignedCourses?.length || 0})</span>
                </div>
                {fac.assignedCourses?.length ? (
                  <div className="space-y-1">
                    {fac.assignedCourses.map((c) => (
                      <div key={c._id} className="text-xs bg-blue-50/70 text-blue-900 px-2.5 py-1 rounded-lg">
                        <strong>{c.courseCode}</strong>: {c.courseName}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">No courses assigned yet</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Update Faculty' : 'Add Faculty Member'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Faculty Code *</label>
              <input type="text" value={form.facultyCode} onChange={(e) => setForm({ ...form, facultyCode: e.target.value })} placeholder="FAC108" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Designation *</label>
              <select value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600">
                <option value="Professor">Professor</option>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Assistant Professor">Assistant Professor</option>
                <option value="Visiting Faculty">Visiting Faculty</option>
                <option value="HOD">HOD</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">First Name *</label>
              <input type="text" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name *</label>
              <input type="text" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email *</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department *</label>
              <select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white outline-none focus:border-blue-600">
                <option value="">Select Dept</option>
                {departments.map((d) => (
                  <option key={d._id} value={d._id}>{d.departmentCode} - {d.departmentName}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Experience (Years)</label>
              <input type="number" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Specializations (comma separated)</label>
              <input type="text" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} placeholder="AI, Cloud, DBMS" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-blue-600" />
            </div>
          </div>

          {!editingId && (
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input type="checkbox" checked={form.createAccount} onChange={(e) => setForm({ ...form, createAccount: e.target.checked })} />
              <span>Auto-create Faculty login account (default password: <code>faculty123</code>)</span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold">
              {editingId ? 'Save Changes' : 'Add Faculty'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FacultyPage;
