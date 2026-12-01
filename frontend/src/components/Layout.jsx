import React, { useState } from 'react';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookOpen,
  CalendarCheck,
  Award,
  BarChart3,
  GraduationCap,
  LogOut,
  Menu,
  X,
  Database
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Layout = ({ activeTab, setActiveTab, children }) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Faculty', 'Student'] },
    { id: 'portal', label: 'My Academic Portal', icon: GraduationCap, roles: ['Student'] },
    { id: 'students', label: 'Student Management', icon: Users, roles: ['Admin', 'Faculty'] },
    { id: 'faculty', label: 'Faculty Directory', icon: UserCheck, roles: ['Admin'] },
    { id: 'academics', label: 'Courses & Departments', icon: BookOpen, roles: ['Admin', 'Faculty', 'Student'] },
    { id: 'attendance', label: 'Attendance Tracker', icon: CalendarCheck, roles: ['Admin', 'Faculty', 'Student'] },
    { id: 'exams', label: 'Exams & Marks', icon: Award, roles: ['Admin', 'Faculty', 'Student'] },
    { id: 'reports', label: 'SQL/MongoDB Reports', icon: BarChart3, roles: ['Admin', 'Faculty'] }
  ].filter((item) => item.roles.includes(user?.role));

  const roleBadgeColor =
    user?.role === 'Admin'
      ? 'bg-blue-100 text-blue-800 border-blue-200'
      : user?.role === 'Faculty'
      ? 'bg-emerald-100 text-emerald-800 border-emerald-200'
      : 'bg-indigo-100 text-indigo-800 border-indigo-200';

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-68 bg-campus-900 text-white flex flex-col transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5 border-b border-blue-800/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center shadow-md">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight leading-tight">Smart Campus</h1>
              <p className="text-[11px] text-blue-200 font-medium">DBMS Performance Hub</p>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-blue-200 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3 mx-3 mt-4 rounded-xl bg-blue-950/60 border border-blue-800/60 flex items-center gap-2.5 text-xs text-blue-100">
          <Database className="w-4 h-4 text-emerald-400 shrink-0" />
          <div>
            <div className="font-semibold text-white">MongoDB Connected</div>
            <div className="text-[11px] text-blue-300">SmartCampusDB (10 Collections)</div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-950/40'
                    : 'text-blue-100/80 hover:bg-blue-800/50 hover:text-white'
                }`}
              >
                <Icon className="w-4.5 h-4.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-blue-800/60">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.username}</p>
              <p className="text-xs text-blue-300 truncate">{user?.email}</p>
            </div>
            <span className={`px-2 py-0.5 text-[11px] font-bold rounded-full border ${roleBadgeColor}`}>
              {user?.role}
            </span>
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-blue-800/60 hover:bg-rose-600 text-blue-100 hover:text-white text-sm font-medium transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-lg font-bold text-slate-800 capitalize">
                {navItems.find((i) => i.id === activeTab)?.label || 'Dashboard'}
              </h2>
              <p className="text-xs text-slate-500 hidden sm:block">
                Smart Campus Academic & Student Performance Management System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-medium text-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Role: {user?.role}</span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
