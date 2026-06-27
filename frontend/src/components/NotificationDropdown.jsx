import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BellIcon, 
  CheckIcon, 
  XMarkIcon,
  TrashIcon,
  CheckCircleIcon 
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';

const NotificationDropdown = ({ 
  notifications, 
  unreadCount,
  onMarkAsRead,
  onMarkAllAsRead,
  onDelete,
  onClose 
}) => {
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  // Handle notification click
  const handleNotificationClick = (notification) => {
    // Mark as read
    if (!notification.isRead) {
      onMarkAsRead(notification._id);
    }

    // Navigate to redirect URL if available
    if (notification.redirectUrl) {
      navigate(notification.redirectUrl);
      onClose();
    }
  };

  // Get notification icon based on type
  const getNotificationIcon = (type) => {
    const iconClass = "h-5 w-5";
    
    switch (type) {
      case 'booking_created':
      case 'booking_confirmed':
        return <CheckCircleIcon className={`${iconClass} text-green-500`} />;
      case 'booking_cancelled':
        return <XMarkIcon className={`${iconClass} text-red-500`} />;
      case 'booking_completed':
        return <CheckIcon className={`${iconClass} text-blue-500`} />;
      case 'payment_success':
      case 'partial_payment_received':
        return <CheckCircleIcon className={`${iconClass} text-green-500`} />;
      case 'payment_pending':
      case 'payment_failed':
        return <XMarkIcon className={`${iconClass} text-orange-500`} />;
      case 'invoice_generated':
        return <CheckIcon className={`${iconClass} text-purple-500`} />;
      default:
        return <BellIcon className={`${iconClass} text-gray-500`} />;
    }
  };

  // Format notification time
  const formatTime = (date) => {
    try {
      const notifDate = new Date(date);
      const now = new Date();
      const diff = now - notifDate;
      const minutes = Math.floor(diff / 60000);
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(diff / 86400000);

      if (minutes < 1) return 'Just now';
      if (minutes < 60) return `${minutes}m ago`;
      if (hours < 24) return `${hours}h ago`;
      if (days < 7) return `${days}d ago`;
      return format(notifDate, 'MMM d, yyyy');
    } catch (e) {
      return '';
    }
  };

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 mt-3 w-96 max-w-[calc(100vw-2rem)] bg-white shadow-2xl rounded-xl border border-gray-100 z-[60] max-h-[80vh] flex flex-col"
    >
      {/* Header */}
      <div className="p-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white rounded-t-xl">
        <h3 className="text-lg font-bold text-[#001B44]">
          Notifications
          {unreadCount > 0 && (
            <span className="ml-2 px-2 py-1 text-xs bg-[#0B71B9] text-white rounded-full">
              {unreadCount}
            </span>
          )}
        </h3>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllAsRead}
            className="text-sm text-[#0B71B9] hover:underline flex items-center gap-1"
          >
            <CheckIcon className="h-4 w-4" />
            Mark all read
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="overflow-y-auto flex-1">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <BellIcon className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="text-sm">No notifications yet</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map((notification) => (
              <div
                key={notification._id}
                className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer relative group ${
                  !notification.isRead ? 'bg-blue-50/50' : ''
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                {/* Unread indicator */}
                {!notification.isRead && (
                  <div className="absolute left-2 top-1/2 -translate-y-1/2 w-2 h-2 bg-[#0B71B9] rounded-full" />
                )}

                <div className="flex gap-3 pl-3">
                  {/* Icon */}
                  <div className="flex-shrink-0 mt-1">
                    {getNotificationIcon(notification.type)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-gray-900 mb-1">
                      {notification.title}
                    </h4>
                    <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                      {notification.message}
                    </p>
                    <span className="text-xs text-gray-400">
                      {formatTime(notification.createdAt)}
                    </span>
                  </div>

                  {/* Delete button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(notification._id);
                    }}
                    className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded"
                  >
                    <TrashIcon className="h-4 w-4 text-red-500" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      {notifications.length > 0 && (
        <div className="p-3 border-t border-gray-100 bg-gray-50 rounded-b-xl">
          <button
            onClick={() => {
              navigate('/user-dashboard?tab=notifications');
              onClose();
            }}
            className="w-full text-sm text-center text-[#0B71B9] hover:underline font-medium"
          >
            View all notifications
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
