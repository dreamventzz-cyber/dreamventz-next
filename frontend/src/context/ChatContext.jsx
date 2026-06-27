import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';

const ChatContext = createContext(null);

// Helper to get auth token from Redux OR localStorage (survives page refresh)
const resolveToken = (loggedInUser) => {
  try {
    // 1. Try Redux state (set immediately after login)
    if (loggedInUser?.token) return loggedInUser.token;
    if (loggedInUser?.accessToken) return loggedInUser.accessToken;

    // 2. Fall back to localStorage (survives page refresh)
    const rawToken = localStorage.getItem('token');
    if (rawToken) return rawToken;

    const rawUser = localStorage.getItem('user');
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      if (parsed?.token) return parsed.token;
      if (parsed?.accessToken) return parsed.accessToken;
    }

    // 3. Check vendor/venue tokens
    const vendorToken = localStorage.getItem('vendorToken');
    if (vendorToken) return vendorToken;

    const venueToken = localStorage.getItem('venueToken');
    if (venueToken) return venueToken;

    return null;
  } catch (e) {
    return null;
  }
};

export const ChatProvider = ({ children }) => {
  const [conversations, setConversations] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const loggedInUser = useSelector(state => state.auth?.loggedInUser);
  const isFetchingRef = useRef(false);

  const getAuthHeaders = useCallback(() => {
    const token = resolveToken(loggedInUser);
    return token ? { Authorization: `Bearer ${token}` } : {};
  }, [loggedInUser]);

  const fetchConversations = useCallback(async () => {
    const headers = getAuthHeaders();

    // Abort if no token at all (truly not logged in)
    if (!headers.Authorization) {
      return;
    }

    // Prevent concurrent fetches
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    try {
      setLoading(true);
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/conversations`,
        {
          headers,
          withCredentials: true
        }
      );

      if (response.data.success) {
        setConversations(response.data.conversations || []);
        const unread = (response.data.conversations || []).reduce(
          (acc, conv) => acc + (conv.unreadCount || 0),
          0
        );
        setUnreadCount(unread);
      }
    } catch (error) {
      // Only log actual errors, not auth failures for non-logged-in users
      if (error.response?.status !== 401) {
        console.error('ChatContext: Error fetching conversations:', error.response?.data || error.message);
      }
      setConversations([]);
    } finally {
      setLoading(false);
      isFetchingRef.current = false;
    }
  }, [getAuthHeaders]);

  const markAsRead = useCallback(async (conversationId) => {
    try {
      await axios.put(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/read/${conversationId}`,
        {},
        {
          headers: getAuthHeaders(),
          withCredentials: true
        }
      );

      // Update local state
      setConversations(prev =>
        prev.map(conv =>
          conv._id === conversationId
            ? { ...conv, unreadCount: 0 }
            : conv
        )
      );

      setUnreadCount(prev => {
        const conv = conversations.find(c => c._id === conversationId);
        return Math.max(0, prev - (conv?.unreadCount || 0));
      });
    } catch (error) {
      // Silently fail mark-as-read — non-critical
    }
  }, [conversations, getAuthHeaders]);

  const sendMessage = useCallback(async (conversationId, content) => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/send`,
        { conversationId, content },
        {
          headers: getAuthHeaders(),
          withCredentials: true
        }
      );
      return response.data;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }, [getAuthHeaders]);

  const startConversation = useCallback(async (recipientId, recipientType, initialMessage) => {
    try {
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/start`,
        { recipientId, recipientType, initialMessage },
        {
          headers: getAuthHeaders(),
          withCredentials: true
        }
      );

      if (response.data.success) {
        // Refresh list so new conversation appears
        await fetchConversations();
        return response.data.conversation;
      }
    } catch (error) {
      console.error('Error starting conversation:', error);
      throw error;
    }
  }, [fetchConversations, getAuthHeaders]);

  // Fetch conversations on mount and poll every 10 seconds to keep list updated
  useEffect(() => {
    fetchConversations();

    const interval = setInterval(() => {
      fetchConversations();
    }, 10000); // 10 seconds auto-refresh

    return () => clearInterval(interval);
  }, [fetchConversations]);


  const value = {
    conversations,
    unreadCount,
    loading,
    fetchConversations,
    markAsRead,
    sendMessage,
    startConversation
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    // Return safe defaults if context is not available
    return {
      conversations: [],
      unreadCount: 0,
      loading: false,
      fetchConversations: () => Promise.resolve(),
      markAsRead: () => Promise.resolve(),
      sendMessage: async () => { throw new Error('Chat context not available'); },
      startConversation: async () => { throw new Error('Chat context not available'); }
    };
  }
  return context;
};

export default ChatContext;