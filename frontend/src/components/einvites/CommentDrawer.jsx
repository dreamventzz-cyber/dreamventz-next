import React, { useState, useEffect, useRef } from 'react';
import { useEInvites } from '../../context/EInvitesContext';
import axiosInstance from '../../utils/axiosInstance';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function CommentDrawer({ postId, isOpen, onClose }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { socket, currentUser } = useEInvites();
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;
    if (!isOpen || !postId) return;

    const fetchComments = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get(`/api/einvites/posts/${postId}/comments`);
        if (isMounted) setComments(res.data?.data || []);
      } catch (err) {
        console.error('Failed to load comments:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchComments();
    return () => { isMounted = false; };
  }, [isOpen, postId]);

  useEffect(() => {
    if (!isOpen || !socket || !postId) return;

    socket.emit('joinPostRoom', postId);

    const handleNewComment = (newComment) => {
      setComments((prev) => {
        const existsTop = prev.some((c) => c._id === newComment._id);
        if (existsTop) return prev;
        if (newComment.parentId) {
          return prev.map((c) => {
            if (c._id === newComment.parentId) {
              const replyExists = c.replies?.some((r) => r._id === newComment._id);
              if (replyExists) return c;
              return { ...c, replies: [...(c.replies || []), newComment] };
            }
            return c;
          });
        }
        return [newComment, ...prev];
      });
    };

    socket.on('newComment', handleNewComment);

    return () => {
      socket.emit('leavePostRoom', postId);
      socket.off('newComment', handleNewComment);
    };
  }, [isOpen, socket, postId]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'auto';
    return () => { document.body.style.overflow = 'auto'; };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && currentUser) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen, currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || !currentUser) return;

    setSubmitting(true);
    try {
      await axiosInstance.post(`/api/einvites/posts/${postId}/comments`, {
        text: inputValue.trim(),
        parentId: replyTo?._id || null,
      });
      setInputValue('');
      setReplyTo(null);
    } catch (err) {
      toast.error('Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      await axiosInstance.delete(`/api/einvites/comments/${commentId}`);
      setComments((prev) =>
        prev.filter((c) => c._id !== commentId)
          .map((c) => ({ ...c, replies: (c.replies || []).filter((r) => r._id !== commentId) }))
      );
      toast.success('Comment deleted');
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  if (!isOpen) return null;

  const currentUserId = String(currentUser?._id || currentUser?.id || '');

  return (
    <>
      <div className="fixed inset-0 bg-[#001B44]/30 backdrop-blur-[2px] z-40" onClick={onClose} />
      <div className="fixed md:top-0 right-0 bottom-0 md:w-[400px] w-full bg-white z-50 flex flex-col shadow-2xl md:rounded-l-2xl rounded-t-2xl overflow-hidden animate-in slide-in-from-right duration-300">

        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
          <div>
            <h3 className="text-xl font-bold text-[#001B44]">Comments</h3>
            <p className="text-xs text-gray-500 font-medium mt-0.5">Professional Discussion</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-[#001B44] hover:bg-gray-100 rounded-lg transition-all">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[#F8FAFC]">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0B71B9]" />
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-12 px-6">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 border border-gray-100 shadow-sm">
                <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-gray-500 font-bold text-sm">No comments yet</p>
              <p className="text-xs text-gray-400 mt-1">Join the conversation with your professional insights</p>
            </div>
          ) : (
            <div className="space-y-8">
              {comments.map((comment) => (
                <div key={comment._id} className="group">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#001B44] flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm">
                      {(comment.userId?.name || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-start mb-1.5">
                          <h5 className="font-bold text-sm text-[#001B44] truncate pr-4">
                            {comment.userId?.name || 'Professional User'}
                          </h5>
                        </div>
                        <p className="text-sm text-[#374151] leading-relaxed break-words">{comment.text}</p>
                      </div>
                      <div className="flex items-center gap-5 mt-2 px-1">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tight">
                          {new Date(comment.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                        {currentUser && (
                          <button
                            onClick={() => { setReplyTo({ _id: comment._id, name: comment.userId?.name || 'User' }); inputRef.current?.focus(); }}
                            className="text-[10px] font-bold text-[#0B71B9] hover:underline uppercase tracking-tight"
                          >
                            Reply
                          </button>
                        )}
                        {currentUserId === String(comment.userId?._id) && (
                          <button
                            onClick={() => handleDelete(comment._id)}
                            className="text-[10px] font-bold text-[#DC2626] hover:underline uppercase tracking-tight opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Replies */}
                  {comment.replies && comment.replies.length > 0 && (
                    <div className="ml-14 mt-6 space-y-6 border-l-2 border-gray-100 pl-4">
                      {comment.replies.map((reply) => (
                        <div key={reply._id} className="flex gap-3 group">
                          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-bold text-xs flex-shrink-0">
                            {(reply.userId?.name || 'U').charAt(0).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                              <h5 className="font-bold text-xs text-[#001B44] mb-1">{reply.userId?.name || 'User'}</h5>
                              <p className="text-xs text-[#374151] leading-relaxed break-words">{reply.text}</p>
                            </div>
                            <div className="flex items-center gap-4 mt-1.5 px-1">
                              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tight">
                                {new Date(reply.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                              </span>
                              {currentUserId === String(reply.userId?._id) && (
                                <button
                                  onClick={() => handleDelete(reply._id)}
                                  className="text-[9px] font-bold text-[#DC2626] hover:underline uppercase tracking-tight opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-gray-100 bg-white">
          {!currentUser ? (
            <div className="text-center p-4 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <p className="text-sm font-bold text-[#001B44] mb-3">Login to participate in the discussion</p>
              <button
                onClick={() => { onClose(); navigate('/userlogin'); }}
                className="bg-[#001B44] text-white text-xs font-bold px-8 py-2.5 rounded-lg hover:bg-[#0B71B9] transition-all shadow-sm uppercase tracking-wider"
              >
                Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              {replyTo && (
                <div className="flex justify-between items-center bg-[#0B71B9]/5 px-4 py-2 rounded-lg border border-[#0B71B9]/10">
                  <span className="text-[10px] font-bold text-[#0B71B9] uppercase tracking-wider">Replying to {replyTo.name}</span>
                  <button type="button" onClick={() => setReplyTo(null)} className="text-[#0B71B9] hover:text-[#001B44] transition-colors">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              )}
              <div className="flex gap-3 items-end">
                <div className="w-10 h-10 rounded-full bg-[#001B44]/5 flex items-center justify-center text-[#001B44] font-bold text-sm flex-shrink-0 border border-[#001B44]/10">
                  {(currentUser?.name || 'U').charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Contribute to the discussion..."
                    className="w-full border border-gray-200 rounded-xl pl-4 pr-12 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#001B44] focus:border-[#001B44] transition-all bg-gray-50/50 resize-none h-12 min-h-[48px]"
                    rows={1}
                  />
                  <button
                    type="submit"
                    disabled={submitting || !inputValue.trim()}
                    className="absolute right-2 bottom-2 bg-[#001B44] hover:bg-[#0B71B9] text-white rounded-lg w-8 h-8 flex items-center justify-center transition-all disabled:opacity-30 disabled:hover:bg-[#001B44] shadow-sm"
                  >
                    {submitting ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}