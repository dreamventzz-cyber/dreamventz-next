import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useSelector } from 'react-redux';
import { selectLoggedInUser } from '../component/UserLogin/authSlice';

export const EInvitesContext = createContext(null);

export default function EInvitesProvider({ children }) {
  const reduxUser = useSelector(selectLoggedInUser);
  const [currentUser, setCurrentUser] = useState(null);
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Sync currentUser from Redux first, fallback to localStorage
  useEffect(() => {
    if (reduxUser) {
      setCurrentUser(reduxUser);
      return;
    }
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const parsed = JSON.parse(userStr);
        setCurrentUser(parsed);
      } else {
        setCurrentUser(null);
      }
    } catch {
      setCurrentUser(null);
    }
  }, [reduxUser]);

  // Socket setup
  useEffect(() => {
    let token = null;
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const parsed = JSON.parse(userStr);
        token = parsed?.token || null;
      }
    } catch {}

    const socketUrl =
      process.env.NEXT_PUBLIC_SOCKET_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      'http://localhost:8001';

    const newSocket = io(socketUrl, {
      auth: { token },
      autoConnect: false,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    newSocket.connect();

    newSocket.on('connect_error', (err) => {
      console.warn('Socket connection error:', err.message);
    });

    newSocket.on('notificationUpdate', (data) => {
      setNotifications((prev) => [data, ...prev]);
      setUnreadCount((prev) => prev + 1);
    });

    setSocket(newSocket);

    return () => {
      newSocket.off('notificationUpdate');
      newSocket.disconnect();
    };
  }, []);

  // Join user notification room when currentUser is set
  useEffect(() => {
    if (socket && currentUser) {
      const userId = currentUser._id || currentUser.id;
      if (userId) {
        socket.emit('joinUserRoom', userId);
      }
    }
  }, [socket, currentUser]);

  return (
    <EInvitesContext.Provider
      value={{
        currentUser,
        socket,
        notifications,
        unreadCount,
        setNotifications,
        setUnreadCount,
      }}
    >
      {children}
    </EInvitesContext.Provider>
  );
}

export function useEInvites() {
  const context = useContext(EInvitesContext);
  if (!context) {
    throw new Error('useEInvites must be used within an EInvitesProvider');
  }
  return context;
}