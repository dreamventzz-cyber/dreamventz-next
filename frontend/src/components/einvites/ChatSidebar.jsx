import React from 'react';
import { useEInvites } from '../../context/EInvitesContext';

export default function ChatSidebar({ chats, activeChatId, onSelectChat }) {
  const { currentUser } = useEInvites();

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-[#F8FAFC]/50">
        <h3 className="text-xl font-bold text-[#001B44] tracking-tight">Messages</h3>
        <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-400">
           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
           </svg>
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {chats.length === 0 ? (
          <div className="p-8 text-center">
            <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100 opacity-50">
               <svg className="w-6 h-6 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
               </svg>
            </div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No conversations</p>
          </div>
        ) : (
          chats.map((chat) => {
            const other = chat.participants?.find(p => String(p._id) !== String(currentUser?._id));
            const isActive = activeChatId === chat._id;
            const lastMsg = chat.lastMessage;

            return (
              <div
                key={chat._id}
                onClick={() => onSelectChat(chat._id)}
                className={`p-5 flex items-start gap-4 cursor-pointer transition-all border-b border-gray-50 ${isActive ? 'bg-[#0B71B9]/5 border-l-4 border-l-[#0B71B9]' : 'hover:bg-gray-50'}`}
              >
                <div className="relative flex-shrink-0">
                  <div className="w-12 h-12 rounded-full bg-[#001B44] flex items-center justify-center text-white font-bold text-lg shadow-sm">
                    {(other?.name || 'U').charAt(0).toUpperCase()}
                  </div>
                  {/* Status Indicator */}
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" title="Online" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <h4 className={`text-sm font-bold truncate transition-colors ${isActive ? 'text-[#001B44]' : 'text-gray-900 group-hover:text-[#0B71B9]'}`}>
                      {other?.name || 'Authorized Member'}
                    </h4>
                    {lastMsg && (
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter shrink-0 ml-2">
                        {new Date(lastMsg.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </span>
                    )}
                  </div>
                  <p className={`text-xs truncate font-medium ${isActive ? 'text-[#0B71B9]' : 'text-gray-500'}`}>
                    {lastMsg?.text || <span className="italic opacity-50 uppercase tracking-widest text-[9px] font-bold">New Discussion Started</span>}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}