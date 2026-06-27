import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import useChat from '../../hooks/useChat';
import ChatSidebar from '../../components/einvites/ChatSidebar';
import ChatWindow from '../../components/einvites/ChatWindow';

export default function ChatPage() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const { chats, messages, loading, fetchChats, openChat, markRead } = useChat();

  useEffect(() => {
    fetchChats();
  }, [fetchChats]);

  useEffect(() => {
    if (chatId) {
      openChat(chatId);
      markRead(chatId);
    }
  }, [chatId, openChat, markRead]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col pt-20">
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-10 flex gap-8 h-[calc(100vh-80px)]">
        
        {/* Sidebar Expansion */}
        <div className="w-full md:w-80 lg:w-96 flex-shrink-0 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
          <ChatSidebar 
            chats={chats} 
            activeChatId={chatId} 
            onSelectChat={(id) => navigate(`/e-invites/chat/${id}`)}
          />
        </div>

        {/* Main Interface Window */}
        <div className="hidden md:flex flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex-col">
          <ChatWindow chatId={chatId} messages={messages} />
        </div>

      </div>

      {/* Mobile Interaction Overlay */}
      {chatId && (
        <div className="fixed inset-0 z-[60] bg-white md:hidden animate-in slide-in-from-right duration-300">
           <div className="h-20 bg-white border-b border-gray-100 flex items-center px-6 gap-4">
              <button 
                onClick={() => navigate('/e-invites/chat')}
                className="p-2 -ml-2 text-[#001B44] hover:bg-gray-100 rounded-lg transition-all"
              >
                 <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <h3 className="font-bold text-[#001B44] text-lg">Conversation</h3>
           </div>
           <div className="h-[calc(100vh-80px)] flex flex-col">
              <ChatWindow chatId={chatId} messages={messages} />
           </div>
        </div>
      )}
    </div>
  );
}
