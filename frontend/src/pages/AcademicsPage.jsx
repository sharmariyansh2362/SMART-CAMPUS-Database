import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Users, Building2, Calendar, BookOpen } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';

const AcademicsPage = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'Admin';

  const [subTab, setSubTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [facultyList, setFacultyList] = useState([]);
  const [students, setStudents] = useState([]);

  // Course Modal
  const [courseModal, setCourseModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseForm, setCourseForm] = useState({
    courseCode: '', courseName: '', credits: 4, departmentId: '', facultyId: '', semesterNumber: 5, syllabusModules: '', description: ''
  });

  // Enrolled Students Modal
  const [enrolledModal, setEnrolledModal] = useState(null);
  const [enrollStudentId, setEnrollStudentId] = useState('');
  const [enrollSemId, setEnrollSemId] = useState('');

  // Department Modal
  const [deptModal, setDeptModal] = useState(false);
  const [deptForm, setDeptForm] = useState({ departmentCode: '', departmentName: '', hodName: '', establishedYear: 2010, contactEmail: '' });

  // Semester Modal
  const [semModal, setSemModal] = useState(false);
  const [semForm, setSemForm] = useState({ semesterName: '', semesterNumber: 1, academicYear: '2024-2025', isActive: true });

  const fetchAll = async () => {
    try {
      const requests = [
        api.get('/courses', { params: user?.role === 'Faculty' ? { mine: 'true' } : {} }),
        api.get('/departments'),
        api.get('/semesters')
      ];
      if (isAdmin || user?.role === 'Faculty') {
        requests.push(api.get('/faculty'));
        requests.push(api.get('/students', { params: { limit: 200 } }));
      }
      const results = await Promise.all(requests);
      setCourses(results[0].data || []);
      setDepartments(results[1].data || []);
      setSemesters(results[2].data || []);
      if (results[3]) setFacultyList(results[3].data || []);
      if (results[4]) setStudents(results[4].data.students || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load academic catalog', 'error');
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const saveCourse = async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await api.put(`/courses/${editingCourse}`, courseForm);
        showToast('Course updated', 'success');
      } else {
        await api.post('/courses', courseForm);
        showToast('Course created', 'success');
      }
      setCourseModal(false);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save course', 'error');
    }
  };

  const deleteCourse = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await api.delete(`/courses/${id}`);
      showToast('Course deleted', 'success');
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delete failed', 'error');
    }
  };

  const openEnrolled = async (course) => {
    try {
      const { data } = await api.get(`/courses/${course._id}/students`);
      setEnrolledModal({ course, list: data });
      setEnrollStudentId(students[0]?._id || '');
      setEnrollSemId(semesters.find((s) => s.isActive)?._id || semesters[0]?._id || '');
    } catch {
      showToast('Failed to load enrolled students', 'error');
    }
  };

  const handleEnroll = async (e) => {
    e.preventDefault();
    if (!enrollStudentId || !enrollSemId) return;
    try {
      await api.post(`/courses/${enrolledModal.course._id}/enroll`, {
        studentId: enrollStudentId,
        semesterId: enrollSemId
      });
      showToast('Student enrolled in course', 'success');
      openEnrolled(enrolledModal.course);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Enrollment failed (may already be enrolled)', 'error');
    }
  };

  const saveDepartment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/departments', deptForm);
      showToast('Department added', 'success');
      setDeptModal(false);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add department', 'error');
    }
  };

  const saveSemester = async (e) => {
    e.preventDefault();
    try {
      await api.post('/semesters', semForm);
      showToast('Semester added', 'success');
      setSemModal(false);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add semester', 'error');
    }
  };

  const toggleSemesterActive = async (sem) => {
    try {
      await api.put(`/semesters/${sem._id}`, { isActive: !sem.isActive });
      showToast(`Semester ${sem.semesterName} status updated`, 'success');
      fetchAll();
    } catch (err) {
      showToast('Could not update semester', 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-xs">
          {[
            { id: 'courses', label: 'Courses & Assignments', icon: BookOpen },
            { id: 'departments', label: 'Departments', icon: Building2 },
            { id: 'semesters', label: 'Semesters', icon: Calendar }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  subTab === tab.id ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {isAdmin && subTab === 'courses' && (
          <button
            onClick={() => {
              setEditingCourse(null);
              setCourseForm({
                courseCode: '', courseName: '', credits: 4,
                departmentId: departments[0]?._id || '',
                facultyId: facultyList[0]?._id || '',
                semesterNumber: 5, syllabusModules: '', description: ''
              });
              setCourseModal(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Course</span>
          </button>
        )}
        {isAdmin && subTab === 'departments' && (
          <button
            onClick={() => setDeptModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Department</span>
          </button>
        )}
        {isAdmin && subTab === 'semesters' && (
          <button
            onClick={() => setSemModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Semester</span>
          </button>
        )}
      </div>

      {/* COURSES TAB */}
      {subTab === 'courses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((c) => (
            <div key={c._id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
                      {c.courseCode}
                    </span>
                    <span className="text-xs font-medium text-slate-500">{c.credits} Credits • Sem {c.semesterNumber}</span>
                  </div>
                  {isAdmin && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setEditingCourse(c._id);
                          setCourseForm({
                            courseCode: c.courseCode,
                            courseName: c.courseName,
                            credits: c.credits,
                            departmentId: c.departmentId?._id || '',
                            facultyId: c.facultyId?._id || '',
                            semesterNumber: c.semesterNumber,
                            syllabusModules: Array.isArray(c.syllabusModules) ? c.syllabusModules.join(', ') : '',
                            description: c.description || ''
                          });
                          setCourseModal(true);
                        }}
                        className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => deleteCourse(c._id)} className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <h4 className="text-base font-bold text-slate-900 mt-2">{c.courseName}</h4>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{c.description}</p>

                <div className="mt-3 text-xs space-y-1 text-slate-700">
                  <div><strong>Dept:</strong> {c.departmentId?.departmentName}</div>
                  <div><strong>Instructor:</strong> {c.facultyId ? `${c.facultyId.firstName} ${c.facultyId.lastName}` : 'Unassigned'}</div>
                </div>

                {c.syllabusModules?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {c.syllabusModules.slice(0, 4).map((m) => (
                      <span key={m} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[11px]">{m}</span>
                    ))}
                  </div>
                )}
              </div>

              {(isAdmin || user?.role === 'Faculty') && (
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">{c.enrolledCount || 0} Students Enrolled</span>
                  <button
                    onClick={() => openEnrolled(c)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Manage Roster</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* DEPARTMENTS TAB */}
      {subTab === 'departments' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {departments.map((d) => (
            <div key={d._id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-campus-900 text-white text-xs font-bold">{d.departmentCode}</span>
                <span className="text-xs text-slate-500">Est. {d.establishedYear}</span>
              </div>
              <h4 className="text-lg font-bold text-slate-900 mt-3">{d.departmentName}</h4>
              <p className="text-xs text-slate-600 mt-1">HOD: <strong>{d.hodName || 'TBD'}</strong> • {d.contactEmail}</p>
              <div className="grid grid-cols-3 gap-3 mt-4 pt-3 border-t border-slate-100 text-center">
                <div className="bg-blue-50 rounded-xl p-2">
                  <div className="text-lg font-bold text-blue-800">{d.totalStudents}</div>
                  <div className="text-[11px] text-blue-600">Students</div>
                </div>
                <div className="bg-indigo-50 rounded-xl p-2">
                  <div className="text-lg font-bold text-indigo-800">{d.totalFaculty}</div>
                  <div className="text-[11px] text-indigo-600">Faculty</div>
                </div>
                <div className="bg-emerald-50 rounded-xl p-2">
                  <div className="text-lg font-bold text-emerald-800">{d.totalCourses}</div>
                  <div className="text-[11px] text-emerald-600">Courses</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SEMESTERS TAB */}
      {subTab === 'semesters' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase">
              <tr>
                <th className="py-3 px-4">Semester Name</th>
                <th className="py-3 px-4">Term #</th>
                <th className="py-3 px-4">Academic Year</th>
                <th className="py-3 px-4">Status</th>
                {isAdmin && <th className="py-3 px-4 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {semesters.map((s) => (
                <tr key={s._id}>
                  <td className="py-3 px-4 font-semibold text-slate-800">{s.semesterName}</td>
                  <td className="py-3 px-4">Semester {s.semesterNumber}</td>
                  <td className="py-3 px-4">{s.academicYear}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${s.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                      {s.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => toggleSemesterActive(s)}
                        className="text-xs font-semibold text-blue-600 hover:underline"
                      >
                        Toggle Active
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Course Modal */}
      <Modal isOpen={courseModal} onClose={() => setCourseModal(false)} title={editingCourse ? 'Edit Course' : 'Add New Course'}>
        <form onSubmit={saveCourse} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course Code *</label>
              <input type="text" required value={courseForm.courseCode} onChange={(e) => setCourseForm({ ...courseForm, courseCode: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Credits (1-8) *</label>
              <input type="number" min="1" max="8" required value={courseForm.credits} onChange={(e) => setCourseForm({ ...courseForm, credits: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Course Name *</label>
            <input type="text" required value={courseForm.courseName} onChange={(e) => setCourseForm({ ...courseForm, courseName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department *</label>
              <select required value={courseForm.departmentId} onChange={(e) => setCourseForm({ ...courseForm, departmentId: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                {departments.map((d) => <option key={d._id} value={d._id}>{d.departmentCode}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Assign Faculty *</label>
              <select required value={courseForm.facultyId} onChange={(e) => setCourseForm({ ...courseForm, facultyId: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                {facultyList.map((f) => <option key={f._id} value={f._id}>{f.firstName} {f.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Semester # *</label>
              <input type="number" min="1" max="8" required value={courseForm.semesterNumber} onChange={(e) => setCourseForm({ ...courseForm, semesterNumber: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Syllabus Modules (comma separated)</label>
            <input type="text" value={courseForm.syllabusModules} onChange={(e) => setCourseForm({ ...courseForm, syllabusModules: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea rows="2" value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCourseModal(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Save Course</button>
          </div>
        </form>
      </Modal>

      {/* Course Roster / Enroll Modal */}
      <Modal
        isOpen={Boolean(enrolledModal)}
        onClose={() => setEnrolledModal(null)}
        title={enrolledModal ? `Enrolled Students: ${enrolledModal.course.courseCode} - ${enrolledModal.course.courseName}` : ''}
      >
        {enrolledModal && (
          <div className="space-y-4">
            {isAdmin && (
              <form onSubmit={handleEnroll} className="flex flex-wrap gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <select value={enrollStudentId} onChange={(e) => setEnrollStudentId(e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white">
                  {students.map((s) => (
                    <option key={s._id} value={s._id}>{s.studentRoll} - {s.firstName} {s.lastName}</option>
                  ))}
                </select>
                <select value={enrollSemId} onChange={(e) => setEnrollSemId(e.target.value)} className="px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white">
                  {semesters.map((s) => <option key={s._id} value={s._id}>{s.semesterName}</option>)}
                </select>
                <button type="submit" className="px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold">Enroll</button>
              </form>
            )}

            <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl">
              {enrolledModal.list.length === 0 ? (
                <p className="p-4 text-center text-xs text-slate-400">No students enrolled yet.</p>
              ) : (
                enrolledModal.list.map((e) => (
                  <div key={e._id} className="flex items-center justify-between px-4 py-2.5 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{e.studentId.studentRoll}</span> — {e.studentId.firstName} {e.studentId.lastName}
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">{e.status}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Dept Modal */}
      <Modal isOpen={deptModal} onClose={() => setDeptModal(false)} title="Add Department">
        <form onSubmit={saveDepartment} className="space-y-3">
          <input type="text" required placeholder="Code (e.g. AI&DS)" value={deptForm.departmentCode} onChange={(e) => setDeptForm({ ...deptForm, departmentCode: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="text" required placeholder="Department Name" value={deptForm.departmentName} onChange={(e) => setDeptForm({ ...deptForm, departmentName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="text" placeholder="HOD Name" value={deptForm.hodName} onChange={(e) => setDeptForm({ ...deptForm, hodName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="email" placeholder="Contact Email" value={deptForm.contactEmail} onChange={(e) => setDeptForm({ ...deptForm, contactEmail: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setDeptModal(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Add Department</button>
          </div>
        </form>
      </Modal>

      {/* Semester Modal */}
      <Modal isOpen={semModal} onClose={() => setSemModal(false)} title="Add Semester">
        <form onSubmit={saveSemester} className="space-y-3">
          <input type="text" required placeholder="Semester Name (e.g. Semester 6 Spring 2025)" value={semForm.semesterName} onChange={(e) => setSemForm({ ...semForm, semesterName: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="number" min="1" max="8" required placeholder="Semester Number (1-8)" value={semForm.semesterNumber} onChange={(e) => setSemForm({ ...semForm, semesterNumber: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <input type="text" required placeholder="Academic Year (e.g. 2024-2025)" value={semForm.academicYear} onChange={(e) => setSemForm({ ...semForm, academicYear: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setSemModal(false)} className="px-4 py-2 rounded-xl border border-slate-300 text-sm">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">Add Semester</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AcademicsPage;
