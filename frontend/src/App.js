import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ApplyLeave from './pages/ApplyLeave';
import MyLeaves from './pages/MyLeaves';
import MyBalance from './pages/MyBalance';
import TeamLeaves from './pages/TeamLeaves';
import ApproveRequests from './pages/ApproveRequests';
import Notifications from './pages/Notifications';
import Employees from './pages/admin/Employees';
import Departments from './pages/admin/Departments';
import LeaveTypes from './pages/admin/LeaveTypes';
import Reports from './pages/admin/Reports';

import './App.css';

// Authenticated layout: navbar + sidebar + content area
const AuthLayout = () => (
  <div className="app-layout">
    <Navbar />
    <div className="app-body">
      <Sidebar />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Authenticated routes */}
          <Route
            element={
              <PrivateRoute>
                <AuthLayout />
              </PrivateRoute>
            }
          >
            <Route path="/dashboard" element={<Dashboard />} />
            <Route
              path="/apply-leave"
              element={
                <PrivateRoute allowedRoles={['EMPLOYEE', 'ADMIN']}>
                  <ApplyLeave />
                </PrivateRoute>
              }
            />
            <Route
              path="/my-leaves"
              element={
                <PrivateRoute allowedRoles={['EMPLOYEE']}>
                  <MyLeaves />
                </PrivateRoute>
              }
            />
            <Route
              path="/my-balance"
              element={
                <PrivateRoute allowedRoles={['EMPLOYEE']}>
                  <MyBalance />
                </PrivateRoute>
              }
            />
            <Route
              path="/team-leaves"
              element={
                <PrivateRoute allowedRoles={['MANAGER']}>
                  <TeamLeaves />
                </PrivateRoute>
              }
            />
            <Route
              path="/approve"
              element={
                <PrivateRoute allowedRoles={['MANAGER', 'ADMIN']}>
                  <ApproveRequests />
                </PrivateRoute>
              }
            />
            <Route path="/notifications" element={<Notifications />} />

            {/* Admin routes */}
            <Route
              path="/admin/employees"
              element={
                <PrivateRoute allowedRoles={['ADMIN']}>
                  <Employees />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/departments"
              element={
                <PrivateRoute allowedRoles={['ADMIN']}>
                  <Departments />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/leave-types"
              element={
                <PrivateRoute allowedRoles={['ADMIN']}>
                  <LeaveTypes />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <PrivateRoute allowedRoles={['ADMIN']}>
                  <Reports />
                </PrivateRoute>
              }
            />
          </Route>

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
