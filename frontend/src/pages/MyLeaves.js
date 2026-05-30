import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axios';
import Loader from '../components/Loader';
import '../styles/leaves.css';

const StatusBadge = ({ status }) => (
  <span className={`status-badge status-${status?.toLowerCase()}`}>{status}</span>
);

const MyLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchLeaves = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosInstance.get(`/leave-requests/me?page=${page}&size=10`);
      if (res.data.content) {
        setLeaves(res.data.content);
        setTotalPages(res.data.totalPages || 1);
      } else {
        setLeaves(Array.isArray(res.data) ? res.data : []);
        setTotalPages(1);
      }
    } catch {
      setError('Failed to load leave requests.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this leave request?')) return;
    setCancellingId(id);
    setError('');
    setSuccess('');
    try {
      await axiosInstance.delete(`/leave-requests/${id}`);
      setSuccess('Leave request cancelled successfully.');
      fetchLeaves();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel request.');
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>My Leaves</h1>
        <p>View and manage your leave requests</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Leave Type</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Days</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaves.length > 0 ? (
              leaves.map((leave) => (
                <tr key={leave.id}>
                  <td>{leave.leaveTypeName || leave.typeName}</td>
                  <td>{leave.startDate}</td>
                  <td>{leave.endDate}</td>
                  <td>{leave.workingDays ?? leave.days ?? '-'}</td>
                  <td className="reason-cell">{leave.reason}</td>
                  <td><StatusBadge status={leave.status} /></td>
                  <td>
                    {leave.status === 'PENDING' && (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancel(leave.id)}
                        disabled={cancellingId === leave.id}
                      >
                        {cancellingId === leave.id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center empty-state">
                  No leave requests found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
          >
            Previous
          </button>
          <span className="page-info">Page {page + 1} of {totalPages}</span>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page === totalPages - 1}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default MyLeaves;
