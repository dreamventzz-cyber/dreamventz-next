import React from 'react';
import { useNavigate } from 'react-router-dom';
import useEInvitesNotifications from '../../hooks/useEInvitesNotifications';
import axiosInstance from '../../utils/axiosInstance';
import { toast } from 'react-hot-toast';

const NOTIF_TYPES = {
  LIKE: { label: 'High Priority Endorsement', color: 'border-l-[#0B71B9]' },
  COMMENT: { label: 'Professional Discussion', color: 'border-l-[#001B44]' },
  APPLICATION: { label: 'Strategic Proposal Received', color: 'border-l-[#059669]' },
  ACCEPTANCE: { label: 'Selection Confirmed', color: 'border-l-[#059669]' },
  MESSAGE: { label: 'Encrypted Message', color: 'border-l-[#0B71B9]' },
  SYSTEM: { label: 'Administrative Brief', color: 'border-l-gray-400' },
};

export default function NotificationsPage() {
  const { notifications, loading, markAsRead, markAllAsRead } = useEInvitesNotifications();
  const navigate = useNavigate();

  const handleAction = async (notif) => {
    if (!notif.isRead) await markAsRead(notif._id);
    if (notif.postId) navigate(`/e-invites/post/${notif.postId?._id || notif.postId}`);
    else if (notif.type === 'MESSAGE') navigate('/e-invites/chat');
  };

  const handleReadAll = async () => {
    try {
      await markAllAsRead();
      toast.success('Professional activity log updated');
    } catch {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pt-24 pb-20 px-6">
      <div className="max-w-3xl mx-auto">
        
        {/* Header Segment */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#001B44] tracking-tight">Professional Alerts</h1>
            <p className="text-[#6B7280] mt-1.5 font-medium text-sm">Review your latest platform activities and engagements.</p>
          </div>
          {notifications.some(n => !n.isRead) && (
            <button
              onClick={handleReadAll}
              className="text-xs font-bold text-[#0B71B9] hover:text-[#001B44] uppercase tracking-widest transition-colors flex items-center gap-2"
            >
              Clear All Notifications
            </button>
          )}
        </div>

        {/* Notif List */}
        <div className="space-y-4">
          {loading ? (
            <div className="flex justify-center py-20">
               <div className="animate-spin rounded-full h-10 w-10 border-b-4 border-[#001B44]" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-16 text-center shadow-sm">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 border border-gray-100 opacity-50">
                   <svg className="w-10 h-10 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                   </svg>
                </div>
                <p className="text-gray-400 font-bold uppercase tracking-widest text-xs">No active alerts recorded</p>
                <p className="text-[10px] text-gray-300 mt-2">Check back later for new engagements.</p>
            </div>
          ) : (
            notifications.map((n) => {
              const cfg = NOTIF_TYPES[n.type] || NOTIF_TYPES.SYSTEM;
              return (
                <div
                  key={n._id}
                  onClick={() => handleAction(n)}
                  className={`group bg-white rounded-xl border border-gray-100 shadow-sm p-5 cursor-pointer transition-all hover:shadow-md hover:border-gray-200 border-l-[6px] ${cfg.color} ${!n.isRead ? 'bg-[#0B71B9]/5' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-12 h-12 rounded-full bg-[#001B44] flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-sm">
                        {(n.senderId?.name || 'S').charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 pr-4">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-bold text-[#0B71B9] uppercase tracking-widest">{cfg.label}</span>
                          {!n.isRead && (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0B71B9] shadow-[0_0_8px_rgba(11,113,185,0.5)] animate-pulse" />
                          )}
                        </div>
                        <p className={`text-[15px] leading-snug ${!n.isRead ? 'font-bold text-[#001B44]' : 'text-[#374151]'}`}>
                           <span className="text-[#001B44]">{n.senderId?.name || 'Authorized Member'}</span> {n.message}
                        </p>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight mt-2 flex items-center gap-1.5">
                           <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                           </svg>
                           {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    
                    <button className="opacity-0 group-hover:opacity-100 p-2 text-gray-300 hover:text-[#001B44] transition-all">
                       <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
                       </svg>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
}
