import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import '../styles/leaves.css';

const ApplyLeave = () => {
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [formData, setFormData] = useState({
    leaveTypeId: '',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [workingDays, setWorkingDays] = useState(0);
  const [loading, setLoading] = useState(false);
  const [typesLoading, setTypesLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const res = await axiosInstance.get('/leave-types');
        setLeaveTypes(Array.isArray(res.data) ? res.data : res.data.content || []);
      } catch {
        setError('Failed to load leave types.');
      } finally {
        setTypesLoading(false);
      }
    };
    fetchTypes();
  }, []);

  useEffect(() => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      if (end >= start) {
        let count = 0;
        const current = new Date(start);
        while (current <= end) {
          const day = current.getDay();
          if (day !== 0 && day !== 6) count++;
          current.setDate(current.getDate() + 1);
        }
        setWorkingDays(count);
      } else {
        setWorkingDays(0);
      }
    }
  }, [formData.startDate, formData.endDate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.leaveTypeId || !formData.startDate || !formData.endDate || !formData.reason) {
      setError('Please fill in all required fields.');
      return;
    }
    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      setError('End date must be after start date.');
      return;
    }
    if (workingDays === 0) {
      setError('Selected dates include no working days.');
      return;
    }

    setLoading(true);
    try {
      await axiosInstance.post('/leave-requests', {
        leaveTypeId: formData.leaveTypeId,
        startDate: formData.startDate,
        endDate: formData.endDate,
        reason: formData.reason,
      });
      setSuccess('Leave request submitted successfully!');
      setFormData({ leaveTypeId: '', startDate: '', endDate: '', reason: '' });
      setWorkingDays(0);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit leave request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Apply for Leave</h1>
        <p>Submit a new leave request</p>
      </div>

      <div className="form-card">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="leave-form">
          <div className="form-group">
            <label htmlFor="leaveTypeId">Leave Type *</label>
            <select
              id="leaveTypeId"
              name="leaveTypeId"
              value={formData.leaveTypeId}
              onChange={handleChange}
              disabled={loading || typesLoading}
            >
              <option value="">Select leave type</option>
              {leaveTypes.map((lt) => (
                <option key={lt.id} value={lt.id}>
                  {lt.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="startDate">Start Date *</label>
              <input
                type="date"
                id="startDate"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                disabled={loading}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="form-group">
              <label htmlFor="endDate">End Date *</label>
              <input
                type="date"
                id="endDate"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                disabled={loading}
                min={formData.startDate || new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          {formData.startDate && formData.endDate && (
            <div className="working-days-indicator">
              <span className="wd-label">Working Days:</span>
              <span className="wd-value">{workingDays}</span>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="reason">Reason *</label>
            <textarea
              id="reason"
              name="reason"
              value={formData.reason}
              onChange={handleChange}
              placeholder="Please provide a reason for your leave request..."
              rows={4}
              disabled={loading}
            />
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={loading || typesLoading}>
              {loading ? 'Submitting...' : 'Submit Request'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setFormData({ leaveTypeId: '', startDate: '', endDate: '', reason: '' });
                setWorkingDays(0);
                setError('');
                setSuccess('');
              }}
              disabled={loading}
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyLeave;
