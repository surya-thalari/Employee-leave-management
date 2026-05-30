import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../api/axios';
import Loader from '../../components/Loader';
import '../../styles/admin.css';

const LeaveTypes = () => {
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '', defaultDays: '', carryForward: false });
  const [saving, setSaving] = useState(false);

  const fetchLeaveTypes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosInstance.get('/leave-types');
      setLeaveTypes(Array.isArray(res.data) ? res.data : res.data.content || []);
    } catch {
      setError('Failed to load leave types.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaveTypes();
  }, [fetchLeaveTypes]);

  const openAddForm = () => {
    setEditingType(null);
    setFormData({ name: '', description: '', defaultDays: '', carryForward: false });
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const openEditForm = (lt) => {
    setEditingType(lt);
    setFormData({
      name: lt.name,
      description: lt.description || '',
      defaultDays: lt.defaultDays ?? lt.maxDays ?? '',
      carryForward: lt.carryForward || false,
    });
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Leave type name is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...formData,
        defaultDays: formData.defaultDays ? parseInt(formData.defaultDays, 10) : null,
      };
      if (editingType) {
        await axiosInstance.put(`/leave-types/${editingType.id}`, payload);
        setSuccess('Leave type updated successfully.');
      } else {
        await axiosInstance.post('/leave-types', payload);
        setSuccess('Leave type created successfully.');
      }
      setShowForm(false);
      fetchLeaveTypes();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save leave type.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this leave type?')) return;
    setError('');
    setSuccess('');
    try {
      await axiosInstance.delete(`/leave-types/${id}`);
      setSuccess('Leave type deleted.');
      fetchLeaveTypes();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete leave type.');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1>Leave Types</h1>
          <p>Configure types of leave available to employees</p>
        </div>
        <button className="btn btn-primary" onClick={openAddForm}>+ Add Leave Type</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {showForm && (
        <div className="admin-form-card">
          <h3>{editingType ? 'Edit Leave Type' : 'Add New Leave Type'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Annual Leave"
                disabled={saving}
              />
            </div>
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={2}
                placeholder="Optional description"
                disabled={saving}
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="defaultDays">Default Days Per Year</label>
                <input
                  type="number"
                  id="defaultDays"
                  name="defaultDays"
                  value={formData.defaultDays}
                  onChange={handleChange}
                  placeholder="e.g. 21"
                  min="0"
                  disabled={saving}
                />
              </div>
              <div className="form-group checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="carryForward"
                    checked={formData.carryForward}
                    onChange={handleChange}
                    disabled={saving}
                  />
                  Allow Carry Forward
                </label>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : (editingType ? 'Update' : 'Create')}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Default Days</th>
              <th>Carry Forward</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {leaveTypes.length > 0 ? (
              leaveTypes.map((lt) => (
                <tr key={lt.id}>
                  <td><strong>{lt.name}</strong></td>
                  <td>{lt.description || '-'}</td>
                  <td>{lt.defaultDays ?? lt.maxDays ?? '-'}</td>
                  <td>
                    <span className={`status-badge ${lt.carryForward ? 'status-approved' : 'status-cancelled'}`}>
                      {lt.carryForward ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns">
                      <button className="btn btn-primary btn-sm" onClick={() => openEditForm(lt)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(lt.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="5" className="text-center empty-state">No leave types found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeaveTypes;
