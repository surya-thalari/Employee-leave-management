import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../api/axios';
import Loader from '../components/Loader';
import '../styles/dashboard.css';

const StatusBadge = ({ status }) => (
  <span className={`status-badge status-${status?.toLowerCase()}`}>{status}</span>
);

const Dashboard = () => {
  const { user, role } = useAuth();
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        if (role === 'EMPLOYEE') {
          const [balanceRes, leavesRes] = await Promise.all([
            axiosInstance.get('/leave-balances/me'),
            axiosInstance.get('/leave-requests/me?page=0&size=5'),
          ]);
          setData({ balances: balanceRes.data, recentLeaves: leavesRes.data });
        } else if (role === 'MANAGER') {
          const [pendingRes, teamRes] = await Promise.all([
            axiosInstance.get('/leave-requests/team?status=PENDING&page=0&size=5'),
            axiosInstance.get('/leave-requests/team?page=0&size=1'),
          ]);
          setData({
            pendingCount: pendingRes.data.totalElements || pendingRes.data.length || 0,
            teamLeaves: pendingRes.data.content || pendingRes.data,
          });
        } else if (role === 'ADMIN') {
          const [empRes, pendingRes, deptRes] = await Promise.all([
            axiosInstance.get('/users?page=0&size=1'),
            axiosInstance.get('/leave-requests?status=PENDING&page=0&size=1'),
            axiosInstance.get('/departments'),
          ]);
          setData({
            totalEmployees: empRes.data.totalElements || empRes.data.length || 0,
            pendingRequests: pendingRes.data.totalElements || pendingRes.data.length || 0,
            totalDepartments: Array.isArray(deptRes.data) ? deptRes.data.length : 0,
          });
        }
      } catch (err) {
        setError('Failed to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    if (role) fetchDashboardData();
  }, [role]);

  if (loading) return <Loader />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Welcome back, <strong>{user?.name}</strong></p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {role === 'EMPLOYEE' && (
        <>
          <h2 className="section-title">Leave Balances</h2>
          <div className="cards-grid">
            {data.balances && data.balances.length > 0 ? (
              data.balances.map((bal) => (
                <div key={bal.leaveTypeId || bal.id} className="stat-card">
                  <div className="stat-card-title">{bal.leaveTypeName || bal.typeName}</div>
                  <div className="stat-card-value">{bal.remaining ?? bal.remainingDays}</div>
                  <div className="stat-card-sub">
                    {bal.used ?? bal.usedDays} used / {bal.total ?? bal.totalDays} total
                  </div>
                  <div className="progress-bar-wrap">
                    <div
                      className="progress-bar"
                      style={{
                        width: `${Math.min(
                          100,
                          (((bal.used ?? bal.usedDays) / (bal.total ?? bal.totalDays)) * 100) || 0
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))
            ) : (
              <p className="empty-state">No leave balance data available.</p>
            )}
          </div>

          <h2 className="section-title" style={{ marginTop: '2rem' }}>Recent Leave Requests</h2>
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Days</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(data.recentLeaves?.content || data.recentLeaves || []).length > 0 ? (
                  (data.recentLeaves?.content || data.recentLeaves).map((leave) => (
                    <tr key={leave.id}>
                      <td>{leave.leaveTypeName || leave.typeName}</td>
                      <td>{leave.startDate}</td>
                      <td>{leave.endDate}</td>
                      <td>{leave.workingDays ?? leave.days}</td>
                      <td><StatusBadge status={leave.status} /></td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="5" className="text-center">No recent requests.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <Link to="/apply-leave" className="btn btn-primary">Apply for Leave</Link>
            <Link to="/my-leaves" className="btn btn-secondary" style={{ marginLeft: '1rem' }}>View All Leaves</Link>
          </div>
        </>
      )}

      {role === 'MANAGER' && (
        <>
          <div className="cards-grid">
            <div className="stat-card highlight">
              <div className="stat-card-title">Pending Requests</div>
              <div className="stat-card-value">{data.pendingCount || 0}</div>
              <div className="stat-card-sub">Awaiting your approval</div>
            </div>
          </div>
          <h2 className="section-title" style={{ marginTop: '2rem' }}>Pending Team Requests</h2>
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Type</th>
                  <th>Start Date</th>
                  <th>End Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(data.teamLeaves || []).length > 0 ? (
                  (data.teamLeaves).map((leave) => (
                    <tr key={leave.id}>
                      <td>{leave.employeeName || leave.userName}</td>
                      <td>{leave.leaveTypeName || leave.typeName}</td>
                      <td>{leave.startDate}</td>
                      <td>{leave.endDate}</td>
                      <td><StatusBadge status={leave.status} /></td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="5" className="text-center">No pending requests.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <Link to="/approve" className="btn btn-primary">Review Requests</Link>
            <Link to="/team-leaves" className="btn btn-secondary" style={{ marginLeft: '1rem' }}>View Team Leaves</Link>
          </div>
        </>
      )}

      {role === 'ADMIN' && (
        <>
          <div className="cards-grid">
            <div className="stat-card">
              <div className="stat-card-title">Total Employees</div>
              <div className="stat-card-value">{data.totalEmployees || 0}</div>
              <div className="stat-card-sub">Registered users</div>
            </div>
            <div className="stat-card highlight">
              <div className="stat-card-title">Pending Requests</div>
              <div className="stat-card-value">{data.pendingRequests || 0}</div>
              <div className="stat-card-sub">Awaiting approval</div>
            </div>
            <div className="stat-card">
              <div className="stat-card-title">Departments</div>
              <div className="stat-card-value">{data.totalDepartments || 0}</div>
              <div className="stat-card-sub">Active departments</div>
            </div>
          </div>
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/approve" className="btn btn-primary">Review Requests</Link>
            <Link to="/admin/employees" className="btn btn-secondary">Manage Employees</Link>
            <Link to="/admin/reports" className="btn btn-secondary">View Reports</Link>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
