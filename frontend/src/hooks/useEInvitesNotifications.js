import { useCallback } from 'react';
import axiosInstance from '../utils/axiosInstance';
import { useEInvites } from '../context/EInvitesContext';

/**
 * E-Invites specific notifications hook.
 * Separate from useNotifications.js (which is the Navbar/booking notification hook).
 * Uses EInvitesContext for shared state so NotificationBell and NotificationsPage stay in sync.
 */
export const useEInvitesNotifications = () => {
  const {
    notifications,
    setNotifications,
    unreadCount,
    setUnreadCount,
  } = useEInvites();

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await axiosInstance.get('/api/einvites/notifications');
      const data = res.data?.data || [];
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.read).length);
    } catch (err) {
      // Silently fail — user may not be logged in
    }
  }, [setNotifications, setUnreadCount]);

  const markAllAsRead = useCallback(async () => {
    try {
      await axiosInstance.patch('/api/einvites/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all as read', err);
    }
  }, [setNotifications, setUnreadCount]);

  const markAsRead = useCallback(async (id) => {
    try {
      await axiosInstance.patch(`/api/einvites/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => n._id === id ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking notification as read', err);
    }
  }, [setNotifications, setUnreadCount]);

  return {
    notifications,
    unreadCount,
    fetchNotifications,
    markAllAsRead,
    markAsRead,
  };
};

export default useEInvitesNotifications;
