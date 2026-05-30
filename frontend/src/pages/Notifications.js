import React, { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axios';
import Loader from '../components/Loader';
import '../styles/leaves.css';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [markingAll, setMarkingAll] = useState(false);

  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/notifications');
      setNotifications(Array.isArray(res.data) ? res.data : res.data.content || []);
    } catch {
      setError('Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      await axiosInstance.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch {
      // silent
    }
  };

  const markAllAsRead = async () => {
    setMarkingAll(true);
    try {
      await axiosInstance.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      setError('Failed to mark all as read.');
    } finally {
      setMarkingAll(false);
    }
  };

  if (loading) return <Loader />;

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="page-container">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h1>Notifications</h1>
          <p>{unreadCount} unread notification{unreadCount !== 1 ? 's' : ''}</p>
        </div>
        {unreadCount > 0 && (
          <button
            className="btn btn-secondary"
            onClick={markAllAsRead}
            disabled={markingAll}
          >
            {markingAll ? 'Marking...' : 'Mark All as Read'}
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="notifications-list">
        {notifications.length > 0 ? (
          notifications.map((notif) => (
            <div
              key={notif.id}
              className={`notification-item ${!notif.read ? 'unread' : ''}`}
            >
              <div className="notif-content">
                <p className="notif-message">{notif.message || notif.content}</p>
                <span className="notif-time">
                  {notif.createdAt
                    ? new Date(notif.createdAt).toLocaleString()
                    : '-'}
                </span>
              </div>
              {!notif.read && (
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => markAsRead(notif.id)}
                >
                  Mark Read
                </button>
              )}
            </div>
          ))
        ) : (
          <div className="empty-state-box">
            <p>No notifications yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
