import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEInvites } from '../../context/EInvitesContext';
import useEInvitesNotifications from '../../hooks/useEInvitesNotifications';

export default function NotificationBell() {
  const navigate = useNavigate();
  const { notifications, loading } = useEInvitesNotifications();
  const { socket, currentUser } = useEInvites();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    if (!socket || !currentUser) return;
    socket.emit('joinNotifications', currentUser._id);
    return () => socket.emit('leaveNotifications', currentUser._id);
  }, [socket, currentUser]);

  return (
    <button
      onClick={() => navigate('/e-invites/notifications')}
      className="relative p-2.5 text-[#001B44] hover:bg-gray-100 rounded-lg transition-all border border-transparent hover:border-gray-200"
      title="Professional Alerts"
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
      </svg>
      {unreadCount > 0 && (
        <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0B71B9] text-[9px] font-bold text-white ring-2 ring-white shadow-sm">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </button>
  );
}
