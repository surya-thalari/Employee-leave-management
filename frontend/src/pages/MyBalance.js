import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axios';
import Loader from '../components/Loader';
import '../styles/leaves.css';

const MyBalance = () => {
  const [balances, setBalances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const res = await axiosInstance.get('/leave-balances/me');
        setBalances(Array.isArray(res.data) ? res.data : []);
      } catch {
        setError('Failed to load leave balances.');
      } finally {
        setLoading(false);
      }
    };
    fetchBalance();
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>My Leave Balance</h1>
        <p>Overview of your available leave days</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="balance-grid">
        {balances.length > 0 ? (
          balances.map((bal) => {
            const total = bal.total ?? bal.totalDays ?? 0;
            const used = bal.used ?? bal.usedDays ?? 0;
            const remaining = bal.remaining ?? bal.remainingDays ?? (total - used);
            const percent = total > 0 ? Math.round((used / total) * 100) : 0;

            return (
              <div key={bal.leaveTypeId || bal.id} className="balance-card">
                <div className="balance-card-header">
                  <h3 className="balance-type-name">{bal.leaveTypeName || bal.typeName}</h3>
                  <span className="balance-year">{bal.year || new Date().getFullYear()}</span>
                </div>
                <div className="balance-stats">
                  <div className="balance-stat">
                    <span className="balance-stat-value">{total}</span>
                    <span className="balance-stat-label">Total</span>
                  </div>
                  <div className="balance-stat">
                    <span className="balance-stat-value used">{used}</span>
                    <span className="balance-stat-label">Used</span>
                  </div>
                  <div className="balance-stat">
                    <span className="balance-stat-value remaining">{remaining}</span>
                    <span className="balance-stat-label">Remaining</span>
                  </div>
                </div>
                <div className="progress-bar-wrap">
                  <div
                    className="progress-bar"
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>
                <div className="progress-label">{percent}% used</div>
              </div>
            );
          })
        ) : (
          <p className="empty-state">No leave balance information available.</p>
        )}
      </div>
    </div>
  );
};

export default MyBalance;
