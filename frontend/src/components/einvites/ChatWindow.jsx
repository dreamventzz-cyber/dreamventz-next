import React, { useState, useEffect, useRef } from 'react';
import { useEInvites } from '../../context/EInvitesContext';
import axiosInstance from '../../utils/axiosInstance';
import { toast } from 'react-hot-toast';

const detectContactInfo = (text) => {
  if (!text) return null;

  // 1. Email detection
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/gi;
  if (emailRegex.test(text)) {
    return 'email address';
  }

  // 2. URL/Website detection (excluding general relative page paths, but matching domains)
  const urlRegex = /(https?:\/\/[^\s]+|www\.[a-zA-Z0-9-]+\.[a-z]{2,}|[a-zA-Z0-9-]+\.(com|org|net|co|in|io|info|biz|us)\b)/gi;
  if (urlRegex.test(text)) {
    return 'website link';
  }

  // 3. Phone number detection
  const phoneRegex = /(?:\+?91|0)?[6789]\d{9}\b/g;
  const generalPhoneRegex = /\b\+?\d{1,4}[-.\s]?\(?\d{2,4}\)?[-.\s]?\d{2,4}[-.\s]?\d{3,4}\b/g;
  
  const matches = text.match(phoneRegex) || text.match(generalPhoneRegex);
  if (matches) {
    for (const match of matches) {
      const cleanMatch = match.replace(/[^\d]/g, '');
      if (cleanMatch.length >= 10 && cleanMatch.length <= 13) {
        return 'phone number';
      }
    }
  }

  // 4. Social media usernames or specific direct contact requests with links/handles
  const handleRegex = /\b(?:insta|instagram|fb|facebook|linkedin|linkedin\.com\/in|twitter|github|telegram|tg|skype|wa\.me)\s*(?:is|:|-)?\s*@?[a-zA-Z0-9_.-]{3,}/gi;
  if (handleRegex.test(text)) {
    if (text.includes('@') || text.toLowerCase().includes('.com/')) {
      return 'social media handle/link';
    }
  }

  return null;
};

export default function ChatWindow({ chatId, messages: initialMessages }) {
  const [messages, setMessages] = useState(initialMessages || []);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { currentUser, socket } = useEInvites();
  const scrollRef = useRef(null);

  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!socket || !chatId) return;
    
    socket.emit('joinChat', chatId);
    const handleRecv = (msg) => {
      if (msg.chatId === chatId) {
        setMessages(prev => {
          if (prev.some(m => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
      }
    };
    
    socket.on('receiveMessage', handleRecv);
    return () => {
      socket.emit('leaveChat', chatId);
      socket.off('receiveMessage', handleRecv);
    };
  }, [socket, chatId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !currentUser) return;

    // Detect contact info sharing (bypass prevention)
    const contactInfoType = detectContactInfo(inputValue);
    if (contactInfoType) {
      toast.error(`Sharing direct contact info (${contactInfoType}) is prohibited to prevent platform bypass. Please keep all communication on DreamVentz!`, {
        duration: 5000,
        position: 'top-center'
      });
      return;
    }

    try {
      const res = await axiosInstance.post(`/api/einvites/chats/${chatId}/messages`, { text: inputValue });
      setInputValue('');
      // Optimistic handled by socket usually or explicit update
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.error || 'Failed to send message';
      toast.error(errMsg);
    }
  };

  if (!chatId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#F8FAFC] p-12 text-center">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-8 border border-gray-100 shadow-sm animate-pulse">
           <svg className="w-12 h-12 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z" />
           </svg>
        </div>
        <h3 className="text-2xl font-bold text-[#001B44] mb-4">Select a Conversation</h3>
        <p className="text-gray-500 max-w-xs font-medium uppercase tracking-widest text-[10px]">Your professional encrypted channel for vendor associations.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 bg-[#F8FAFC]">
        {messages.map((m, i) => {
          const isMe = String(m.senderId?._id || m.senderId) === String(currentUser?._id);
          const showDate = i === 0 || new Date(m.createdAt).toDateString() !== new Date(messages[i-1].createdAt).toDateString();
          
          return (
            <React.Fragment key={m._id}>
              {showDate && (
                <div className="flex justify-center my-8">
                  <span className="bg-white border border-gray-200 px-6 py-1.5 rounded-full text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] shadow-sm">
                    {new Date(m.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>
              )}
              <div className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[75%] p-4 rounded-2xl shadow-sm border transition-all ${isMe ? 'bg-[#001B44] border-[#001B44] text-white rounded-br-none' : 'bg-white border-gray-100 text-[#374151] rounded-bl-none'}`}>
                  <p className="text-sm leading-relaxed">{m.text}</p>
                  <div className={`flex items-center gap-1.5 mt-2 justify-end ${isMe ? 'text-white/40' : 'text-gray-400'}`}>
                    <span className="text-[9px] font-bold uppercase tracking-widest">{new Date(m.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                    {isMe && (
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Input */}
      <div className="p-6 border-t border-gray-100 bg-white">
        <form onSubmit={handleSend} className="flex items-center gap-4">
          <button type="button" className="p-2.5 text-gray-400 hover:text-[#001B44] hover:bg-gray-50 rounded-lg transition-all">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /></svg>
          </button>
          <div className="flex-1 relative">
            <input
              type="text"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              placeholder="Type your message here..."
              className="w-full px-5 py-3.5 border border-gray-200 rounded-xl focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] outline-none text-sm transition-all bg-gray-50/50 font-medium"
            />
          </div>
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className="w-12 h-12 bg-[#001B44] text-white rounded-xl flex items-center justify-center hover:bg-[#0B71B9] disabled:opacity-30 transition-all shadow-md"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
          </button>
        </form>
      </div>
    </div>
  );
}