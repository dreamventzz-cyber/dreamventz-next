import { useState, useCallback } from 'react';
import axiosInstance from '../utils/axiosInstance';

export default function useChat() {
  const [chats, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeChatId, setActiveChatId] = useState(null);

  const fetchChats = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get('/api/einvites/chats');
      setChats(res.data.data);
    } catch (err) {
      console.error('Error fetching chats', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const openChat = useCallback(async (chatId) => {
    setActiveChatId(chatId);
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/api/einvites/chats/${chatId}/messages`);
      setMessages(res.data.data);
    } catch (err) {
      console.error('Error opening chat', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const sendMessage = useCallback(async (chatId, { text, imageUrl }) => {
    try {
      const res = await axiosInstance.post(`/api/einvites/chats/${chatId}/messages`, { text, imageUrl });
      return res.data.data;
    } catch (err) {
      console.error('Error sending message', err);
    }
  }, []);

  const markRead = useCallback(async (chatId) => {
    try {
      await axiosInstance.patch(`/api/einvites/chats/${chatId}/messages/read`);
    } catch (err) {
      console.error('Error marking as read', err);
    }
  }, []);

  return { chats, messages, loading, activeChatId, fetchChats, openChat, sendMessage, markRead, setMessages };
}
