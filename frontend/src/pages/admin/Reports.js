import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../api/axios';
import Loader from '../../components/Loader';
import '../../styles/admin.css';

const StatusBadge = ({ status }) => (
  <span className={`status-badge status-${status?.toLowerCase()}`}>{status}</span>
);

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ month: '', department: '', status: '' });
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const currentYear = new Date().getFullYear();
  const months = [
    { value: '1', label: 'January' }, { value: '2', label: 'February' },
    { value: '3', label: 'March' }, { value: '4', label: 'April' },
    { value: '5', label: 'May' }, { value: '6', label: 'June' },
    { value: '7', label: 'July' }, { value: '8', label: 'August' },
    { value: '9', label: 'September' }, { value: '10', label: 'October' },
    { value: '11', label: 'November' }, { value: '12', label: 'December' },
  ];

  useEffect(() => {
    const fetchDepts = async () => {
      try {
        const res = await axiosInstance.get('/departments');
        setDepartments(Array.isArray(res.data) ? res.data : []);
      } catch {}
    };
    fetchDepts();
  }, []);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams({ page, size: 15 });
      if (filters.month) params.append('month', filters.month);
      if (filters.department) params.append('departmentId', filters.department);
      if (filters.status) params.append('status', filters.status);

      const res = await axiosInstance.get(`/leave-requests?${params}`);
      if (res.data.content) {
        setReports(res.data.content);
        setTotalPages(res.data.totalPages || 1);
      } else {
        setReports(Array.isArray(res.data) ? res.data : []);
        setTotalPages(1);
      }
    } catch {
      setError('Failed to load reports.');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(0);
  };

  const clearFilters = () => {
    setFilters({ month: '', department: '', status: '' });
    setPage(0);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Reports</h1>
        <p>Summary of all leave requests — {currentYear}</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="filter-bar filter-bar-multi">
        <div className="filter-group">
          <label>Month</label>
          <select name="month" value={filters.month} onChange={handleFilterChange}>
            <option value="">All Months</option>
            {months.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>Department</label>
          <select name="department" value={filters.department} onChange={handleFilterChange}>
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label>Status</label>
          <select name="status" value={filters.status} onChange={handleFilterChange}>
            <option value="">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
        <button className="btn btn-secondary" onClick={clearFilters}>Clear Filters</button>
      </div>

      {loading ? <Loader fullPage={false} size={32} /> : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Department</th>
                <th>Leave Type</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Days</th>
                <th>Status</th>
                <th>Applied On</th>
              </tr>
            </thead>
            <tbody>
              {reports.length > 0 ? (
                reports.map((r) => (
                  <tr key={r.id}>
                    <td>{r.employeeName || r.userName}</td>
                    <td>{r.departmentName || '-'}</td>
                    <td>{r.leaveTypeName || r.typeName}</td>
                    <td>{r.startDate}</td>
                    <td>{r.endDate}</td>
                    <td>{r.workingDays ?? r.days ?? '-'}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td>{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : '-'}</td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan="8" className="text-center empty-state">No records found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button className="btn btn-secondary btn-sm" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>Previous</button>
          <span className="page-info">Page {page + 1} of {totalPages}</span>
          <button className="btn btn-secondary btn-sm" onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1}>Next</button>
        </div>
      )}
    </div>
  );
};

export default Reports;
