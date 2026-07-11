import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Hospitals from './pages/Hospitals';
import HospitalDetails from './pages/HospitalDetails';
import Doctors from './pages/Doctors';
import BookAppointment from './pages/BookAppointment';
import Profile from './pages/Profile';
import { useApp } from './context/AppContext';

// Private Route Guard
function PrivateRoute({ children }) {
  const { user } = useApp();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      <Navbar />
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
        {children}
      </div>
    </>
  );
}

// Public Route Guard (Wraps normal pages with Navbar)
function LayoutWithNavbar({ children }) {
  return (
    <>
      <Navbar />
      <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
        {children}
      </div>
    </>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public Views */}
        <Route path="/" element={<LayoutWithNavbar><Landing /></LayoutWithNavbar>} />
        <Route path="/login" element={<LayoutWithNavbar><Login /></LayoutWithNavbar>} />
        <Route path="/register" element={<LayoutWithNavbar><Register /></LayoutWithNavbar>} />
        <Route path="/hospitals" element={<LayoutWithNavbar><Hospitals /></LayoutWithNavbar>} />
        <Route path="/hospitals/:id" element={<LayoutWithNavbar><HospitalDetails /></LayoutWithNavbar>} />
        <Route path="/doctors" element={<LayoutWithNavbar><Doctors /></LayoutWithNavbar>} />

        {/* Protected Views */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <Dashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/book"
          element={
            <PrivateRoute>
              <BookAppointment />
            </PrivateRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}
