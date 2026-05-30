import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axios';
import Loader from '../components/Loader';
import '../styles/leaves.css';

const CommentModal = ({ isOpen, onClose, onConfirm, action, required }) => {
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (required && !comment.trim()) {
      setError('Comment is required for rejection.');
      return;
    }
    onConfirm(comment);
    setComment('');
    setError('');
  };

  const handleClose = () => {
    setComment('');
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <h3>{action === 'approve' ? 'Approve Request' : 'Reject Request'}</h3>
          <button className="modal-close" onClick={handleClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label htmlFor="comment">
              Comment {required ? '*' : '(optional)'}
            </label>
            <textarea
              id="comment"
              value={comment}
              onChange={(e) => { setComment(e.target.value); setError(''); }}
              rows={3}
              placeholder={required ? 'Please provide a reason for rejection...' : 'Optional comment...'}
            />
            {error && <span className="field-error">{error}</span>}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={handleClose}>Cancel</button>
          <button
            className={`btn ${action === 'approve' ? 'btn-success' : 'btn-danger'}`}
            onClick={handleConfirm}
          >
            {action === 'approve' ? 'Approve' : 'Reject'}
          </button>
        </div>
      </div>
    </div>
  );
};

const ApproveRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modal, setModal] = useState({ open: false, action: null, leaveId: null });
  const [processing, setProcessing] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosInstance.get(`/leave-requests?status=PENDING&page=${page}&size=10`);
      if (res.data.content) {
        setRequests(res.data.content);
        setTotalPages(res.data.totalPages || 1);
      } else {
        setRequests(Array.isArray(res.data) ? res.data : []);
        setTotalPages(1);
      }
    } catch {
      setError('Failed to load pending requests.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const openModal = (action, leaveId) => {
    setModal({ open: true, action, leaveId });
  };

  const handleAction = async (comment) => {
    const { action, leaveId } = modal;
    setModal({ open: false, action: null, leaveId: null });
    setProcessing(leaveId);
    setError('');
    setSuccess('');
    try {
      const endpoint = action === 'approve'
        ? `/leave-requests/${leaveId}/approve`
        : `/leave-requests/${leaveId}/reject`;
      await axiosInstance.put(endpoint, { comment });
      setSuccess(`Request ${action === 'approve' ? 'approved' : 'rejected'} successfully.`);
      fetchRequests();
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${action} request.`);
    } finally {
      setProcessing(null);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Approve Requests</h1>
        <p>Review and act on pending leave requests</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Leave Type</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Days</th>
              <th>Reason</th>
              <th>Applied On</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.length > 0 ? (
              requests.map((req) => (
                <tr key={req.id}>
                  <td>{req.employeeName || req.userName}</td>
                  <td>{req.leaveTypeName || req.typeName}</td>
                  <td>{req.startDate}</td>
                  <td>{req.endDate}</td>
                  <td>{req.workingDays ?? req.days ?? '-'}</td>
                  <td className="reason-cell">{req.reason}</td>
                  <td>{req.createdAt ? new Date(req.createdAt).toLocaleDateString() : '-'}</td>
                  <td>
                    <div className="action-btns">
                      <button
                        className="btn btn-success btn-sm"
                        onClick={() => openModal('approve', req.id)}
                        disabled={processing === req.id}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => openModal('reject', req.id)}
                        disabled={processing === req.id}
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="text-center empty-state">
                  No pending requests at this time.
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

      <CommentModal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, action: null, leaveId: null })}
        onConfirm={handleAction}
        action={modal.action}
        required={modal.action === 'reject'}
      />
    </div>
  );
};

export default ApproveRequests;
