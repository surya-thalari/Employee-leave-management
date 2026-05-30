import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { role } = useAuth();

  const linkClass = ({ isActive }) =>
    isActive ? 'sidebar-link active' : 'sidebar-link';

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        <div className="sidebar-section">
          <span className="sidebar-section-title">General</span>
          <NavLink to="/dashboard" className={linkClass}>
            <span className="sidebar-icon">📊</span> Dashboard
          </NavLink>
          <NavLink to="/notifications" className={linkClass}>
            <span className="sidebar-icon">🔔</span> Notifications
          </NavLink>
        </div>

        {(role === 'EMPLOYEE' || role === 'ADMIN') && (
          <div className="sidebar-section">
            <span className="sidebar-section-title">Leave</span>
            <NavLink to="/apply-leave" className={linkClass}>
              <span className="sidebar-icon">📝</span> Apply Leave
            </NavLink>
            {role === 'EMPLOYEE' && (
              <>
                <NavLink to="/my-leaves" className={linkClass}>
                  <span className="sidebar-icon">📋</span> My Leaves
                </NavLink>
                <NavLink to="/my-balance" className={linkClass}>
                  <span className="sidebar-icon">📅</span> My Balance
                </NavLink>
              </>
            )}
          </div>
        )}

        {role === 'MANAGER' && (
          <div className="sidebar-section">
            <span className="sidebar-section-title">Team</span>
            <NavLink to="/team-leaves" className={linkClass}>
              <span className="sidebar-icon">👥</span> Team Leaves
            </NavLink>
            <NavLink to="/approve" className={linkClass}>
              <span className="sidebar-icon">✅</span> Approve Requests
            </NavLink>
          </div>
        )}

        {role === 'ADMIN' && (
          <div className="sidebar-section">
            <span className="sidebar-section-title">Management</span>
            <NavLink to="/approve" className={linkClass}>
              <span className="sidebar-icon">✅</span> Approve Requests
            </NavLink>
            <NavLink to="/admin/employees" className={linkClass}>
              <span className="sidebar-icon">👤</span> Employees
            </NavLink>
            <NavLink to="/admin/departments" className={linkClass}>
              <span className="sidebar-icon">🏢</span> Departments
            </NavLink>
            <NavLink to="/admin/leave-types" className={linkClass}>
              <span className="sidebar-icon">🗂️</span> Leave Types
            </NavLink>
            <NavLink to="/admin/reports" className={linkClass}>
              <span className="sidebar-icon">📈</span> Reports
            </NavLink>
          </div>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
