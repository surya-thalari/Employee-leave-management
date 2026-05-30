import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../api/axios';
import Loader from '../../components/Loader';
import '../../styles/admin.css';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);

  const fetchDepartments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosInstance.get('/departments');
      setDepartments(Array.isArray(res.data) ? res.data : []);
    } catch {
      setError('Failed to load departments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const openAddForm = () => {
    setEditingDept(null);
    setFormData({ name: '', description: '' });
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const openEditForm = (dept) => {
    setEditingDept(dept);
    setFormData({ name: dept.name, description: dept.description || '' });
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Department name is required.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (editingDept) {
        await axiosInstance.put(`/departments/${editingDept.id}`, formData);
        setSuccess('Department updated successfully.');
      } else {
        await axiosInstance.post('/departments', formData);
        setSuccess('Department created successfully.');
      }
      setShowForm(false);
      fetchDepartments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save department.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department? This action cannot be undone.')) return;
    setError('');
    setSuccess('');
    try {
      await axiosInstance.delete(`/departments/${id}`);
      setSuccess('Department deleted.');
      fetchDepartments();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete department.');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1>Departments</h1>
          <p>Manage company departments</p>
        </div>
        <button className="btn btn-primary" onClick={openAddForm}>+ Add Department</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {showForm && (
        <div className="admin-form-card">
          <h3>{editingDept ? 'Edit Department' : 'Add New Department'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="name">Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Department name"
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
                rows={3}
                placeholder="Optional description"
                disabled={saving}
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : (editingDept ? 'Update' : 'Create')}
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
              <th>Employees</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {departments.length > 0 ? (
              departments.map((dept) => (
                <tr key={dept.id}>
                  <td><strong>{dept.name}</strong></td>
                  <td>{dept.description || '-'}</td>
                  <td>{dept.employeeCount ?? '-'}</td>
                  <td>
                    <div className="action-btns">
                      <button className="btn btn-primary btn-sm" onClick={() => openEditForm(dept)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(dept.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="4" className="text-center empty-state">No departments found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Departments;
