import React, { useState } from 'react';
import axiosInstance from '../../utils/axiosInstance';
import { toast } from 'react-hot-toast';

const STATUS_CONFIG = {
  pending: { label: 'Pending Review', color: 'text-amber-700 bg-amber-50 border-amber-100', dot: 'bg-amber-500' },
  shortlisted: { label: 'Shortlisted', color: 'text-emerald-700 bg-emerald-50 border-emerald-100', dot: 'bg-emerald-500' },
  rejected: { label: 'Not Selected', color: 'text-rose-700 bg-rose-50 border-rose-100', dot: 'bg-rose-500' },
};

export default function ApplicationCard({ application, onStatusChange }) {
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const vendor = application.vendorId;
  const status = STATUS_CONFIG[application.status] || STATUS_CONFIG.pending;
  const isPending = application.status === 'pending';

  const handleStatus = async (newStatus) => {
    setLoading(true);
    try {
      await onStatusChange(application._id, newStatus);
      toast.success(newStatus === 'shortlisted' ? 'Vendor successfully shortlisted' : 'Vendor removed from consideration');
    } catch {
      toast.error('Failed to update application status');
    } finally {
      setLoading(false);
    }
  };

  const handleMessage = async () => {
    try {
      const res = await axiosInstance.post('/api/einvites/chats', { participantId: vendor?._id });
      window.location.href = `/e-invites/chat/${res.data.data._id}`;
    } catch {
      toast.error('Could not initiate conversation');
    }
  };

  return (
    <div className={`bg-white border rounded-xl overflow-hidden mb-4 transition-all duration-200 ${application.status === 'shortlisted' ? 'border-emerald-200 shadow-md ring-1 ring-emerald-50' : application.status === 'rejected' ? 'border-gray-100 opacity-60' : 'border-gray-200 shadow-sm hover:shadow-md'}`}>

      {/* Card Body */}
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#001B44] flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-sm">
              {(vendor?.name || 'V').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h4 className="font-bold text-[#001B44] text-[15px] truncate">{vendor?.name || 'Professional Vendor'}</h4>
              <p className="text-xs text-gray-500 font-medium truncate">{vendor?.email || ''}</p>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-1.5 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                Applied {new Date(application.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
              </p>
            </div>
          </div>
          <span className={`text-[10px] font-bold px-3 py-1 rounded-full border uppercase tracking-widest flex items-center gap-1.5 shrink-0 ${status.color}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
            {status.label}
          </span>
        </div>

        {/* Quote Panel */}
        {application.quote != null && (
          <div className="mt-5 bg-gray-50 border border-gray-100 rounded-lg px-4 py-3 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest leading-none mb-1">Quoted Price</span>
              <span className="text-[#059669] font-bold text-lg">₹{Number(application.quote).toLocaleString('en-IN')}</span>
            </div>
            <svg className="w-6 h-6 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
        )}

        {/* Proposal Text */}
        <div className="mt-5">
          <p className={`text-sm text-[#374151] leading-relaxed break-words ${!expanded ? 'line-clamp-3' : ''}`}>
            {application.message}
          </p>
          {application.message?.length > 150 && (
            <button onClick={() => setExpanded(e => !e)} className="text-xs text-[#0B71B9] font-bold mt-2 hover:underline uppercase tracking-tight">
              {expanded ? 'Collapse Proposal' : 'View Full Proposal'}
            </button>
          )}
        </div>
      </div>

      {/* Action Tray */}
      <div className="px-6 pb-6 pt-2">
        {isPending ? (
          <div className="flex gap-3">
            <button
              disabled={loading}
              onClick={() => handleStatus('shortlisted')}
              className="flex-1 bg-[#059669] text-white py-2.5 rounded-lg text-xs font-bold hover:bg-[#047857] transition-all disabled:opacity-50 flex items-center justify-center shadow-sm uppercase tracking-wider"
            >
              {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Shortlist'}
            </button>
            <button
              disabled={loading}
              onClick={handleMessage}
              className="flex-1 bg-white text-[#0B71B9] border-2 border-[#0B71B9] py-2.5 rounded-lg text-xs font-bold hover:bg-[#0B71B9]/5 transition-all disabled:opacity-50 flex items-center justify-center uppercase tracking-wider"
            >
              Message
            </button>
            <button
              disabled={loading}
              onClick={() => handleStatus('rejected')}
              className="w-12 h-10 border border-gray-200 text-gray-400 hover:text-[#DC2626] hover:border-[#DC2626] hover:bg-[#DC2626]/5 rounded-lg flex items-center justify-center transition-all disabled:opacity-50"
              title="Reject"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        ) : application.status === 'shortlisted' ? (
          <button
            onClick={handleMessage}
            className="w-full bg-[#0B71B9] text-white py-3 rounded-lg text-xs font-bold hover:bg-[#001B44] transition-all flex items-center justify-center gap-3 shadow-md uppercase tracking-widest"
          >
             <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
             </svg>
             Initiate Discussion
          </button>
        ) : (
          <div className="text-center py-2 bg-gray-50 rounded-lg text-[10px] font-bold text-gray-400 uppercase tracking-widest border border-gray-100">
            Candidate Archived
          </div>
        )}
      </div>
    </div>
  );
}