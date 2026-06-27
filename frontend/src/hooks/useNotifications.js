import { useState, useCallback } from 'react';
import axios from 'axios';

/**
 * ORIGINAL project hook — used by Navbar + NotificationDropdown.
 * Fetches from /api/user-notifications (the existing booking/payment notification system).
 * DO NOT modify this file for E-Invites. Use useEInvitesNotifications.js instead.
 */
export const useNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const getToken = () => {
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const userData = JSON.parse(userStr);
        return userData?.token || null;
      }
    } catch {
      return null;
    }
    return null;
  };

  const fetchNotifications = useCallback(async () => {
    const token = getToken();
    if (!token) return;

    setLoading(true);
    try {
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/user-notifications`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = res.data?.notifications || res.data?.data || [];
      setNotifications(data);
      const unread = data.filter(n => !n.isRead).length;
      setUnreadCount(unread);
    } catch (err) {
      // Silently fail — notifications are non-critical
    } finally {
      setLoading(false);
    }
  }, []);

  const markAsRead = useCallback(async (id) => {
    const token = getToken();
    if (!token) return;
    try {
      await axios.patch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/user-notifications/${id}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotifications(prev =>
        prev.map(n => n._id === id ? { ...n, isRead: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      // Silently fail
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    try {
      await axios.patch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/user-notifications/read-all`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      // Silently fail
    }
  }, []);

  const deleteNotification = useCallback(async (id) => {
    const token = getToken();
    if (!token) return;
    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/user-notifications/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNotifications(prev => prev.filter(n => n._id !== id));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      // Silently fail
    }
  }, []);

  return {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
};
