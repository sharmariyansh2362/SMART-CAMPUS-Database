import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import StudentsPage from './pages/StudentsPage';
import FacultyPage from './pages/FacultyPage';
import AcademicsPage from './pages/AcademicsPage';
import AttendancePage from './pages/AttendancePage';
import ExamsMarksPage from './pages/ExamsMarksPage';
import ReportsPage from './pages/ReportsPage';
import StudentPortalPage from './pages/StudentPortalPage';

const AppRouter = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-blue-800 font-semibold">
        Loading Smart Campus...
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage />;
      case 'portal':
        return <StudentPortalPage />;
      case 'students':
        return <StudentsPage />;
      case 'faculty':
        return <FacultyPage />;
      case 'academics':
        return <AcademicsPage />;
      case 'attendance':
        return <AttendancePage />;
      case 'exams':
        return <ExamsMarksPage />;
      case 'reports':
        return <ReportsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      {renderPage()}
    </Layout>
  );
};

const App = () => (
  <ToastProvider>
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  </ToastProvider>
);

export default App;
