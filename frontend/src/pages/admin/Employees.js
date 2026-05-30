import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../../api/axios';
import Loader from '../../components/Loader';
import '../../styles/admin.css';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({});
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [empRes, deptRes] = await Promise.all([
        axiosInstance.get(`/users?page=${page}&size=10`),
        axiosInstance.get('/departments'),
      ]);
      if (empRes.data.content) {
        setEmployees(empRes.data.content);
        setTotalPages(empRes.data.totalPages || 1);
      } else {
        setEmployees(Array.isArray(empRes.data) ? empRes.data : []);
        setTotalPages(1);
      }
      setDepartments(Array.isArray(deptRes.data) ? deptRes.data : []);
    } catch {
      setError('Failed to load employees.');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const startEdit = (emp) => {
    setEditingId(emp.id);
    setEditData({ role: emp.role, departmentId: emp.departmentId || '', active: emp.active });
  };

  const handleEditChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setEditData({ ...editData, [e.target.name]: value });
  };

  const saveEdit = async (id) => {
    setError('');
    setSuccess('');
    try {
      await axiosInstance.put(`/users/${id}`, editData);
      setSuccess('Employee updated successfully.');
      setEditingId(null);
      fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update employee.');
    }
  };

  const toggleActive = async (emp) => {
    setError('');
    setSuccess('');
    try {
      await axiosInstance.put(`/users/${emp.id}`, { ...emp, active: !emp.active });
      setSuccess(`Employee ${!emp.active ? 'activated' : 'deactivated'} successfully.`);
      fetchEmployees();
    } catch {
      setError('Failed to update employee status.');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Employees</h1>
        <p>Manage employee accounts, roles, and departments</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="table-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Department</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.length > 0 ? (
              employees.map((emp) => (
                <tr key={emp.id}>
                  <td>{emp.name}</td>
                  <td>{emp.email}</td>
                  <td>
                    {editingId === emp.id ? (
                      <select name="role" value={editData.role} onChange={handleEditChange}>
                        <option value="EMPLOYEE">EMPLOYEE</option>
                        <option value="MANAGER">MANAGER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    ) : (
                      <span className="role-badge">{emp.role}</span>
                    )}
                  </td>
                  <td>
                    {editingId === emp.id ? (
                      <select name="departmentId" value={editData.departmentId} onChange={handleEditChange}>
                        <option value="">No Department</option>
                        {departments.map((d) => (
                          <option key={d.id} value={d.id}>{d.name}</option>
                        ))}
                      </select>
                    ) : (
                      emp.departmentName || '-'
                    )}
                  </td>
                  <td>
                    <span className={`status-badge ${emp.active ? 'status-approved' : 'status-cancelled'}`}>
                      {emp.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns">
                      {editingId === emp.id ? (
                        <>
                          <button className="btn btn-success btn-sm" onClick={() => saveEdit(emp.id)}>Save</button>
                          <button className="btn btn-secondary btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                        </>
                      ) : (
                        <>
                          <button className="btn btn-primary btn-sm" onClick={() => startEdit(emp)}>Edit</button>
                          <button
                            className={`btn btn-sm ${emp.active ? 'btn-danger' : 'btn-success'}`}
                            onClick={() => toggleActive(emp)}
                          >
                            {emp.active ? 'Deactivate' : 'Activate'}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan="6" className="text-center empty-state">No employees found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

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

export default Employees;
