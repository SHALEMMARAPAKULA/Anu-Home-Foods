import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const { user, token, loading: authLoading } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refreshNotifications = useCallback(async () => {
    const authToken = token || localStorage.getItem('anu_foods_token');
    if (!user?.id || !authToken) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    setLoading(true);
    setError(null);
    const res = await api.getNotifications(authToken);
    setLoading(false);

    if (res && res.success && Array.isArray(res.data)) {
      setNotifications(res.data);
      setUnreadCount(Number(res.unreadCount ?? res.data.filter(n => !n.is_read).length));
    } else if (!res?.offline) {
      setError(res?.message || 'Failed to load notifications.');
    }
  }, [user, token]);

  useEffect(() => {
    if (authLoading) return;
    if (!user?.id) {
      setNotifications([]);
      setUnreadCount(0);
      setError(null);
      return;
    }

    refreshNotifications();

    const handleFocus = () => refreshNotifications();
    const intervalId = setInterval(refreshNotifications, 30000);
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
    };
  }, [user, token, authLoading, refreshNotifications]);

  const markAsRead = async (notificationId) => {
    const authToken = token || localStorage.getItem('anu_foods_token');
    if (!user?.id || !authToken) return { success: false };

    const res = await api.markNotificationRead(notificationId, authToken);
    if (res && res.success && res.data) {
      setNotifications(prev =>
        prev.map(item => (Number(item.id) === Number(notificationId) ? { ...item, is_read: true } : item))
      );
      setUnreadCount(Number(res.unreadCount ?? 0));
      return { success: true };
    }
    return { success: false, message: res?.message };
  };

  const markAllAsRead = async () => {
    const authToken = token || localStorage.getItem('anu_foods_token');
    if (!user?.id || !authToken) return { success: false };

    const res = await api.markAllNotificationsRead(authToken);
    if (res && res.success && Array.isArray(res.data)) {
      setNotifications(res.data);
      setUnreadCount(Number(res.unreadCount ?? 0));
      return { success: true };
    }
    return { success: false, message: res?.message };
  };

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      loading,
      error,
      refreshNotifications,
      markAsRead,
      markAllAsRead
    }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
