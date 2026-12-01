import React, { useEffect, useState } from 'react';
import { GraduationCap, ShieldCheck, UserCheck, BookOpen, Lock, Mail, User, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../api/client';

const LoginPage = () => {
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const [mode, setMode] = useState('login');
  const [submitting, setSubmitting] = useState(false);

  const [loginData, setLoginData] = useState({ identifier: '', password: '' });
  const [regData, setRegData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'Student',
    firstName: '',
    lastName: '',
    departmentId: ''
  });
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    api.get('/departments').then((res) => setDepartments(res.data)).catch(() => {});
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!loginData.identifier || !loginData.password) {
      showToast('Please enter your username/email and password', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const user = await login(loginData.identifier, loginData.password);
      showToast(`Welcome back, ${user.username} (${user.role})`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Login failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!regData.username || !regData.email || !regData.password || !regData.firstName || !regData.lastName) {
      showToast('Please complete all required registration fields', 'error');
      return;
    }
    if (regData.password.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const user = await register(regData);
      showToast(`Account created! Signed in as ${user.role}`, 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (identifier, password) => {
    setMode('login');
    setLoginData({ identifier, password });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-campus-900 via-blue-900 to-slate-900 flex items-center justify-center p-4">
      <div className="max-w-5xl w-full bg-white rounded-3xl shadow-2xl overflow-hidden grid md:grid-cols-12">
        {/* Left Branding Panel */}
        <div className="md:col-span-5 bg-gradient-to-br from-campus-800 to-campus-900 text-white p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-2xl bg-blue-500 flex items-center justify-center shadow-lg">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-xl leading-tight">Smart Campus</h1>
                <p className="text-xs text-blue-200">MongoDB DBMS Capstone</p>
              </div>
            </div>

            <h2 className="text-2xl font-bold leading-snug mb-3">
              Academic & Student Performance Management
            </h2>
            <p className="text-sm text-blue-100/80 leading-relaxed mb-6">
              Centralized academic analytics platform powered by MongoDB (SmartCampusDB), supporting role-based
              administration, real-time attendance tracking, and automated SGPA evaluation.
            </p>

            <div className="space-y-3 text-xs text-blue-100">
              <div className="flex items-center gap-2.5 bg-white/10 px-3 py-2.5 rounded-xl">
                <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" />
                <span>Admin: Full CRUD, Faculty Assignment & Analytics</span>
              </div>
              <div className="flex items-center gap-2.5 bg-white/10 px-3 py-2.5 rounded-xl">
                <UserCheck className="w-4 h-4 text-sky-300 shrink-0" />
                <span>Faculty: Daily Attendance, Exam Marks & Reports</span>
              </div>
              <div className="flex items-center gap-2.5 bg-white/10 px-3 py-2.5 rounded-xl">
                <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
                <span>Student: Profile, Attendance %, Grades & SGPA</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-5 border-t border-white/15">
            <p className="text-[11px] uppercase tracking-wider text-blue-200 font-semibold mb-2">
              Quick Demo Logins (Click to Autofill)
            </p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => fillDemo('admin', 'admin123')}
                className="px-2.5 py-2 rounded-lg bg-white/10 hover:bg-blue-600 transition text-left"
              >
                <div className="font-bold">Admin</div>
                <div className="text-[10px] text-blue-200 truncate">admin / admin123</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('dr_sharma', 'faculty123')}
                className="px-2.5 py-2 rounded-lg bg-white/10 hover:bg-blue-600 transition text-left"
              >
                <div className="font-bold">Faculty</div>
                <div className="text-[10px] text-blue-200 truncate">dr_sharma</div>
              </button>
              <button
                type="button"
                onClick={() => fillDemo('aarav_sharma', 'student123')}
                className="px-2.5 py-2 rounded-lg bg-white/10 hover:bg-blue-600 transition text-left"
              >
                <div className="font-bold">Student</div>
                <div className="text-[10px] text-blue-200 truncate">aarav_sharma</div>
              </button>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="flex gap-2 p-1 bg-slate-100 rounded-xl w-fit mb-6">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition ${
                mode === 'login' ? 'bg-white text-campus-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`px-5 py-2 rounded-lg text-sm font-semibold transition ${
                mode === 'register' ? 'bg-white text-campus-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Create Account
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h3 className="text-2xl font-bold text-slate-900">Welcome back</h3>
                <p className="text-sm text-slate-500 mt-1">Sign in with your institutional credentials</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Username or Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={loginData.identifier}
                    onChange={(e) => setLoginData({ ...loginData, identifier: e.target.value })}
                    placeholder="e.g., admin or asharma@smartcampus.edu"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    value={loginData.password}
                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md shadow-blue-600/20 transition disabled:opacity-60"
              >
                <span>{submitting ? 'Signing in...' : 'Sign In to Dashboard'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Register Academic Account</h3>
                <p className="text-xs text-slate-500 mt-0.5">Creates linked User & Student/Faculty records in MongoDB</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">First Name</label>
                  <input
                    type="text"
                    value={regData.firstName}
                    onChange={(e) => setRegData({ ...regData, firstName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-blue-600 outline-none"
                    placeholder="Riyansh"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    value={regData.lastName}
                    onChange={(e) => setRegData({ ...regData, lastName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-blue-600 outline-none"
                    placeholder="Sharma"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Username</label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      value={regData.username}
                      onChange={(e) => setRegData({ ...regData, username: e.target.value })}
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-blue-600 outline-none"
                      placeholder="riyansh_s"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Role</label>
                  <select
                    value={regData.role}
                    onChange={(e) => setRegData({ ...regData, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-blue-600 outline-none bg-white"
                  >
                    <option value="Student">Student</option>
                    <option value="Faculty">Faculty</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={regData.email}
                    onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-blue-600 outline-none"
                    placeholder="name@smartcampus.edu"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
                  <select
                    value={regData.departmentId}
                    onChange={(e) => setRegData({ ...regData, departmentId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-blue-600 outline-none bg-white"
                  >
                    <option value="">Select Dept</option>
                    {departments.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.departmentCode} - {d.departmentName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Password (min 6 chars)</label>
                <input
                  type="password"
                  value={regData.password}
                  onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:border-blue-600 outline-none"
                  placeholder="Create password"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition disabled:opacity-60"
              >
                {submitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
